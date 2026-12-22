import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const plans = await prisma.purchasePlan.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        admin: { select: { name: true } },
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                stock: true,
                minimumStock: true,
                price: true,
                stockInspectionStatus: true,
                orderedQuantity: true,
                category: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ plans });
  } catch (error) {
    console.error('Restock Cart GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Create Restock Order Batch & automatically mark selected products as "ordered" (Sedang Dipesan)
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { supplier, priority, notes, items } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Keranjang belanja restock masih kosong' }, { status: 400 });
    }

    const validItems = items.filter((it: any) => (it.productId || it.name) && parseInt(it.quantity) > 0);
    if (validItems.length === 0) {
      return NextResponse.json({ error: 'Jumlah pesan minimal 1 pcs per barang' }, { status: 400 });
    }

    const now = new Date();
    const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = String(Math.floor(100 + Math.random() * 900));
    const batchCode = `PO-${dateStamp}-${suffix}`;

    const plan = await prisma.$transaction(async (tx) => {
      const resolvedItems: Array<{
        productId: string | null;
        name: string;
        quantity: number;
        estimatedPrice: number;
        type: string;
      }> = [];

      for (const it of validItems) {
        const qty = Math.max(1, parseInt(it.quantity) || 1);
        let prod = null;
        if (it.productId) {
          prod = await tx.product.findUnique({ where: { id: it.productId } });
        }

        const estPrice =
          it.estimatedPrice !== undefined && it.estimatedPrice !== ''
            ? Math.max(0, parseFloat(it.estimatedPrice) || 0)
            : prod
            ? Math.round(prod.price * 0.75)
            : 0;

        resolvedItems.push({
          productId: prod?.id || null,
          name: prod?.name || it.name || 'Onderdil Bengkel',
          quantity: qty,
          estimatedPrice: estPrice,
          type: 'admin_purchase',
        });

        if (prod) {
          await tx.product.update({
            where: { id: prod.id },
            data: {
              stockInspectionStatus: 'ordered',
              orderedQuantity: (prod.orderedQuantity || 0) + qty,
              lastInspectedAt: now,
            },
          });

          // Mark pending cashier stock reports for this product as confirmed/ordered
          await tx.stockReport.updateMany({
            where: { productId: prod.id, status: 'pending' },
            data: {
              status: 'confirmed',
              reviewedById: session.userId,
              adminNote: `Masuk daftar restock ${batchCode} (${qty} pcs sedang dipesan)`,
              reviewedAt: now,
            },
          });
        }
      }

      const totalEstimated = resolvedItems.reduce(
        (sum, r) => sum + r.estimatedPrice * r.quantity,
        0
      );

      const createdPlan = await tx.purchasePlan.create({
        data: {
          adminId: session.userId,
          batchCode,
          date: now,
          supplier: supplier?.trim() || 'Agen / Distributor Resmi',
          status: 'ordered',
          priority: priority || 'normal',
          totalEstimated,
          notes: notes?.trim() || null,
          items: {
            create: resolvedItems,
          },
        },
        include: {
          admin: { select: { name: true } },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  stock: true,
                  minimumStock: true,
                  price: true,
                  stockInspectionStatus: true,
                  orderedQuantity: true,
                  category: { select: { name: true } },
                },
              },
            },
          },
        },
      });

      const cashiers = await tx.user.findMany({ where: { role: 'cashier' } });
      if (cashiers.length > 0) {
        await tx.notification.createMany({
          data: cashiers.map((c) => ({
            recipientId: c.id,
            type: 'RESTOCK_ORDERED',
            title: `Restock Sedang Dipesan (${batchCode})`,
            message: `Admin memesan ${resolvedItems.length} jenis barang ke ${createdPlan.supplier}. Status barang di sistem otomatis "Sedang Dipesan".`,
            targetUrl: '/dashboard/cashier/stock',
            priority: 'normal',
          })),
        });
      }

      await tx.auditLog.create({
        data: {
          userId: session.userId,
          action: 'CREATE_RESTOCK_BATCH',
          entity: 'PurchasePlan',
          entityId: createdPlan.id,
          details: `${batchCode}: ${resolvedItems.length} produk dipesan (status=ordered)`,
        },
      });

      return createdPlan;
    });

    return NextResponse.json({ success: true, plan });
  } catch (error) {
    console.error('Restock Cart POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Confirm arrival ("Sudah Sampai & Sudah Disusun") for a batch or single product
export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { planId, receivedItems, productId, receivedQuantity, notes } = body;
    const now = new Date();

    // Case 1: Single product marked "Sudah Sampai & Disusun"
    if (productId && !planId) {
      const prod = await prisma.product.findUnique({ where: { id: productId } });
      if (!prod) {
        return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
      }
      const addQty = Math.max(1, parseInt(receivedQuantity) || prod.orderedQuantity || 10);

      const updated = await prisma.$transaction(async (tx) => {
        const nextStock = prod.stock + addQty;
        const p = await tx.product.update({
          where: { id: prod.id },
          data: {
            stock: nextStock,
            stockInspectionStatus: 'checked_ok',
            orderedQuantity: 0,
            lastInspectedAt: now,
          },
          include: { category: true },
        });

        await tx.inventoryMovement.create({
          data: {
            productId: prod.id,
            previousStock: prod.stock,
            change: addQty,
            currentStock: nextStock,
            type: 'purchase',
            userId: session.userId,
          },
        });

        await tx.auditLog.create({
          data: {
            userId: session.userId,
            action: 'CONFIRM_ITEM_ARRIVED',
            entity: 'Product',
            entityId: prod.id,
            details: `${prod.name} +${addQty} pcs (${prod.stock} -> ${nextStock}), disusun di rak`,
          },
        });

        return p;
      });

      return NextResponse.json({ success: true, product: updated });
    }

    // Case 2: Whole PurchasePlan batch confirmed "Sudah Sampai & Sudah Disusun"
    if (!planId) {
      return NextResponse.json({ error: 'ID paket restock wajib diisi' }, { status: 400 });
    }

    const existingPlan = await prisma.purchasePlan.findUnique({
      where: { id: planId },
      include: { items: true },
    });

    if (!existingPlan) {
      return NextResponse.json({ error: 'Paket restock tidak ditemukan' }, { status: 404 });
    }
    if (existingPlan.status === 'received') {
      return NextResponse.json({ error: 'Paket restock ini sudah pernah dikonfirmasi sampai' }, { status: 400 });
    }

    const qtyOverrideMap: Record<string, number> = {};
    if (Array.isArray(receivedItems)) {
      receivedItems.forEach((ri: any) => {
        if (ri.itemId) {
          qtyOverrideMap[ri.itemId] = Math.max(0, parseInt(ri.receivedQuantity) || 0);
        }
      });
    }

    const updatedPlan = await prisma.$transaction(async (tx) => {
      for (const item of existingPlan.items) {
        const recQty =
          qtyOverrideMap[item.id] !== undefined ? qtyOverrideMap[item.id] : item.quantity;

        await tx.purchasePlanItem.update({
          where: { id: item.id },
          data: { receivedQuantity: recQty },
        });

        if (item.productId && recQty > 0) {
          const prod = await tx.product.findUnique({ where: { id: item.productId } });
          if (prod) {
            const nextStock = prod.stock + recQty;
            await tx.product.update({
              where: { id: prod.id },
              data: {
                stock: nextStock,
                stockInspectionStatus: 'checked_ok',
                orderedQuantity: Math.max(0, (prod.orderedQuantity || 0) - item.quantity),
                lastInspectedAt: now,
              },
            });

            await tx.inventoryMovement.create({
              data: {
                productId: prod.id,
                previousStock: prod.stock,
                change: recQty,
                currentStock: nextStock,
                type: 'purchase',
                userId: session.userId,
              },
            });
          }
        }
      }

      const plan = await tx.purchasePlan.update({
        where: { id: planId },
        data: {
          status: 'received',
          receivedAt: now,
          ...(notes ? { notes: `${existingPlan.notes ? existingPlan.notes + ' | ' : ''}Diterima: ${notes}` } : {}),
        },
        include: {
          admin: { select: { name: true } },
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  name: true,
                  sku: true,
                  stock: true,
                  minimumStock: true,
                  price: true,
                  stockInspectionStatus: true,
                  orderedQuantity: true,
                  category: { select: { name: true } },
                },
              },
            },
          },
        },
      });

      const cashiers = await tx.user.findMany({ where: { role: 'cashier' } });
      if (cashiers.length > 0) {
        await tx.notification.createMany({
          data: cashiers.map((c) => ({
            recipientId: c.id,
            type: 'RESTOCK_ARRIVED',
            title: `Barang Restock Sudah Sampai & Disusun (${plan.batchCode || plan.id.slice(-6).toUpperCase()})`,
            message: `${plan.items.length} jenis barang dari ${plan.supplier || 'Supplier'} sudah tiba dan ditambahkan ke stok rak oleh Admin.`,
            targetUrl: '/dashboard/cashier/stock',
            priority: 'normal',
          })),
        });
      }

      await tx.auditLog.create({
        data: {
          userId: session.userId,
          action: 'CONFIRM_RESTOCK_ARRIVED',
          entity: 'PurchasePlan',
          entityId: plan.id,
          details: `${plan.batchCode || plan.id}: ${plan.items.length} item sudah sampai & disusun ke rak.`,
        },
      });

      return plan;
    });

    return NextResponse.json({ success: true, plan: updatedPlan });
  } catch (error) {
    console.error('Restock Cart PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
