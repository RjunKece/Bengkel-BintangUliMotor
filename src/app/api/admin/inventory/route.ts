import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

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
    } = body;

    if (!id) return NextResponse.json({ error: 'Missing product ID' }, { status: 400 });

    const oldProduct = await prisma.product.findUnique({ where: { id } });
    if (!oldProduct) return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });

    const nextStock = stock !== undefined ? Math.max(0, parseInt(stock)) : oldProduct.stock;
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
        ...(price !== undefined && { price: parseFloat(price) }),
        ...(stock !== undefined && { stock: nextStock }),
        ...(minimumStock !== undefined && { minimumStock: parseInt(minimumStock) }),
        ...(sku !== undefined && { sku }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(categoryId !== undefined && { categoryId }),
        ...(isActive !== undefined && { isActive }),
        ...(nextInspectionStatus !== undefined && { stockInspectionStatus: nextInspectionStatus }),
        ...(orderedQuantity !== undefined && { orderedQuantity: Math.max(0, parseInt(orderedQuantity) || 0) }),
        ...((markInspected || nextInspectionStatus !== undefined) && { lastInspectedAt: new Date() }),
      },
      include: { category: true },
    });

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

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product Update Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
