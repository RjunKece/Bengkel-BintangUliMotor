import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { emitPriceSyncEvent } from '@/lib/priceSyncBus';

// Get all products with inventory status
export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [products, categories] = await Promise.all([
      prisma.product.findMany({
        include: {
          category: true,
          compatibleMotorcycles: {
            include: { brand: true, transmission: true },
          },
          priceHistories: {
            orderBy: { createdAt: 'desc' },
            take: 5,
          },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.category.findMany({
        orderBy: { name: 'asc' },
      }),
    ]);

    return NextResponse.json({ products, categories });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Create product
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, description, price, stock, minimumStock, sku, imageUrl, categoryId, motorcycleIds } = body;

    if (!name || price === undefined || !categoryId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock) || 0,
        minimumStock: parseInt(minimumStock) || 5,
        sku,
        imageUrl,
        categoryId,
        compatibleMotorcycles: motorcycleIds?.length ? { connect: motorcycleIds.map((id: string) => ({ id })) } : undefined,
      },
      include: { category: true },
    });

    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'CREATE_PRODUCT', entity: 'Product', entityId: product.id, details: `Created: ${name}` }
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Update product
export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      id,
      name,
      description,
      price,
      stock,
      minimumStock,
      sku,
      imageUrl,
      categoryId,
      isActive,
      stockInspectionStatus,
      orderedQuantity,
      markInspected,
      showPublicPrice,
    } = body;

    if (!id) return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });

    const oldProduct = await prisma.product.findUnique({ where: { id } });
    if (!oldProduct) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });

    const nextStock = stock !== undefined ? Math.max(0, parseInt(stock)) : oldProduct.stock;
    const nextPrice = price !== undefined ? Math.max(500, parseFloat(price)) : oldProduct.price;
    const priceChanged = price !== undefined && nextPrice !== oldProduct.price;
    const validInspection = ['uninspected', 'ordered', 'left_empty', 'checked_ok'];
    const nextInspectionStatus =
      stockInspectionStatus && validInspection.includes(stockInspectionStatus)
        ? stockInspectionStatus
        : undefined;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(price !== undefined && { price: nextPrice }),
        ...(priceChanged && {
          previousPrice: oldProduct.price,
          priceChangedAt: new Date(),
        }),
        ...(stock !== undefined && { stock: nextStock }),
        ...(minimumStock !== undefined && { minimumStock: parseInt(minimumStock) }),
        ...(sku !== undefined && { sku }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(categoryId !== undefined && { categoryId }),
        ...(isActive !== undefined && { isActive }),
        ...(showPublicPrice !== undefined && { showPublicPrice: Boolean(showPublicPrice) }),
        ...(nextInspectionStatus !== undefined && { stockInspectionStatus: nextInspectionStatus }),
        ...(orderedQuantity !== undefined && { orderedQuantity: Math.max(0, parseInt(orderedQuantity) || 0) }),
        ...((markInspected || nextInspectionStatus !== undefined) && { lastInspectedAt: new Date() }),
      },
      include: { category: true, priceHistories: { orderBy: { createdAt: 'desc' }, take: 5 } },
    });

    if (priceChanged && oldProduct.price > 0) {
      const changePct = Math.round((((nextPrice - oldProduct.price) / oldProduct.price) * 100) * 10) / 10;
      await prisma.priceHistory.create({
        data: {
          productId: id,
          oldPrice: oldProduct.price,
          newPrice: nextPrice,
          changePercent: changePct,
          changedById: session.userId,
          changedByName: session.name,
          note: changePct < 0 ? `Diskon ${Math.abs(changePct)}% oleh Admin` : `Kenaikan +${changePct}% oleh Admin`,
        },
      });
      const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
      if (cashiers.length > 0) {
        const directionText =
          changePct < 0
            ? `Turun / Diskon ${Math.abs(changePct)}%`
            : `Naik +${changePct}%`;
        await prisma.notification.createMany({
          data: cashiers.map((c) => ({
            recipientId: c.id,
            type: 'ADMIN_PRICE_CHANGED',
            title: `Update Harga Admin: ${product.name}`,
            message: `${session.name} mengubah harga dasar ${product.name}: ${directionText} (Rp ${oldProduct.price.toLocaleString('id-ID')} → Rp ${nextPrice.toLocaleString('id-ID')}).`,
            targetUrl: '/dashboard/cashier/stock',
            priority: 'normal',
          })),
        });
      }
    }

    // Inventory movement if stock changed
    if (stock !== undefined && oldProduct && oldProduct.stock !== parseInt(stock)) {
      await prisma.inventoryMovement.create({
        data: {
          productId: id,
          previousStock: oldProduct.stock,
          change: parseInt(stock) - oldProduct.stock,
          currentStock: parseInt(stock),
          type: 'manual_adjustment',
          userId: session.userId,
        }
      });
    }

    const changes: string[] = [];
    if (oldProduct && price !== undefined && oldProduct.price !== parseFloat(price)) changes.push(`Price: ${oldProduct.price} → ${price}`);
    if (oldProduct && stock !== undefined && oldProduct.stock !== parseInt(stock)) changes.push(`Stock: ${oldProduct.stock} → ${stock}`);

    await prisma.auditLog.create({
      data: { userId: session.userId, action: 'UPDATE_PRODUCT', entity: 'Product', entityId: id, details: changes.join(', ') || `Updated: ${name || product.name}` }
    });

    if (priceChanged || showPublicPrice !== undefined || (stock !== undefined && oldProduct.stock !== nextStock)) {
      emitPriceSyncEvent([id], session.name);
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product Update Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Admin Quick Price Edit directly from Catalog or Inventory Card (+/- nominal or %)
export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Hanya Admin yang dapat mengubah harga katalog' }, { status: 403 });
    }

    const body = await req.json();
    const {
      id,
      newPrice,
      deltaPercent,
      deltaNominal,
      workshopPercent,
      takeawayPercent,
      installPercent,
      effortLevel,
      showPublicPrice,
      note,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID produk wajib diisi' }, { status: 400 });
    }

    const oldProduct = await prisma.product.findUnique({ where: { id: String(id) } });
    if (!oldProduct) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    let nextPrice = oldProduct.price;
    if (newPrice !== undefined && newPrice !== null && newPrice !== '') {
      nextPrice = Math.max(500, Math.round(parseFloat(newPrice) || oldProduct.price));
    } else if (deltaPercent !== undefined) {
      nextPrice = Math.max(500, Math.round(oldProduct.price * (1 + (parseFloat(deltaPercent) || 0) / 100)));
    } else if (deltaNominal !== undefined) {
      nextPrice = Math.max(500, Math.round(oldProduct.price + (parseFloat(deltaNominal) || 0)));
    }

    const now = new Date();
    const priceChanged = nextPrice !== oldProduct.price;
    const changePct =
      oldProduct.price > 0
        ? Math.round((((nextPrice - oldProduct.price) / oldProduct.price) * 100) * 10) / 10
        : 0;

    const updated = await prisma.product.update({
      where: { id: oldProduct.id },
      data: {
        price: nextPrice,
        ...(priceChanged && {
          previousPrice: oldProduct.price,
          priceChangedAt: now,
        }),
        ...(workshopPercent !== undefined && {
          workshopPercent: Math.min(50, Math.max(0, parseFloat(workshopPercent) || 0)),
        }),
        ...(takeawayPercent !== undefined && {
          takeawayPercent: Math.min(100, Math.max(0, parseFloat(takeawayPercent) || 0)),
        }),
        ...(installPercent !== undefined && {
          installPercent: Math.min(200, Math.max(0, parseFloat(installPercent) || 0)),
        }),
        ...(effortLevel && ['Ringan', 'Sedang', 'Sulit'].includes(effortLevel) && { effortLevel }),
        ...(showPublicPrice !== undefined && { showPublicPrice: Boolean(showPublicPrice) }),
      },
      include: {
        category: true,
        compatibleMotorcycles: { include: { brand: true, transmission: true } },
        priceHistories: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
    });

    if (priceChanged) {
      const autoNote =
        note?.trim() ||
        (changePct < 0
          ? `Diskon ${Math.abs(changePct)}% oleh Admin`
          : `Kenaikan +${changePct}% oleh Admin`);

      await prisma.priceHistory.create({
        data: {
          productId: oldProduct.id,
          oldPrice: oldProduct.price,
          newPrice: nextPrice,
          changePercent: changePct,
          changedById: session.userId,
          changedByName: session.name,
          note: autoNote,
        },
      });

      const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
      if (cashiers.length > 0) {
        const directionText =
          changePct < 0
            ? `Turun / Diskon ${Math.abs(changePct)}%`
            : `Naik +${changePct}%`;
        await prisma.notification.createMany({
          data: cashiers.map((c) => ({
            recipientId: c.id,
            type: 'ADMIN_PRICE_CHANGED',
            title: `Update Harga Admin: ${updated.name}`,
            message: `${session.name} mengubah harga dasar ${updated.name}: ${directionText} (Rp ${oldProduct.price.toLocaleString('id-ID')} → Rp ${nextPrice.toLocaleString('id-ID')}).`,
            targetUrl: '/dashboard/cashier/stock',
            priority: 'normal',
          })),
        });
      }

      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          action: 'ADMIN_QUICK_PRICE_UPDATE',
          entity: 'Product',
          entityId: oldProduct.id,
          details: `${updated.name}: Rp ${oldProduct.price} -> Rp ${nextPrice} (${changePct > 0 ? '+' : ''}${changePct}%)`,
        },
      });
    }

    if (priceChanged || showPublicPrice !== undefined || workshopPercent !== undefined || takeawayPercent !== undefined || installPercent !== undefined) {
      emitPriceSyncEvent([oldProduct.id], session.name);
    }

    return NextResponse.json({
      success: true,
      product: updated,
      changePercent: changePct,
    });
  } catch (error) {
    console.error('Admin Quick Price PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
