import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { items, total, customerName, customerPhone, source, notes } = body;

    if (!items || !items.length) {
      return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
    }

    const isAssisted =
      (source === 'admin_assisted' || source === 'cashier_pos') &&
      ['admin', 'cashier'].includes(session.role);

    // Process order in a transaction
    const order = await prisma.$transaction(async (tx) => {
      let computedTotal = 0;
      const resolvedItems = [];
      const inventoryUpdates = [];

      for (const item of items) {
        // Try to find the product in the database
        const product = await tx.product.findUnique({ where: { id: item.productId } });

        if (product) {
          // Database product — check stock and track inventory
          if (product.stock < item.quantity) {
            throw new Error(`Stok tidak cukup untuk ${product.name}`);
          }
          const unitPrice = item.unitPrice || product.price;
          computedTotal += unitPrice * item.quantity;
          resolvedItems.push({ ...item, unitPrice, product, isDbProduct: true });
          inventoryUpdates.push({ productId: product.id, quantity: item.quantity, previousStock: product.stock });
        } else if (item.productName && item.unitPrice) {
          // Catalog-only item (from wizard sparepart data)
          // Find or create a product record so the OrderItem FK is satisfied
          let catalogProduct = await tx.product.findFirst({
            where: { sku: `CATALOG-${item.productId}` }
          });

          if (!catalogProduct) {
            // Ensure a default category exists
            let defaultCategory = await tx.category.findFirst({
              where: { name: 'Sparepart Umum' }
            });
            if (!defaultCategory) {
              defaultCategory = await tx.category.create({
                data: { name: 'Sparepart Umum' }
              });
            }

            catalogProduct = await tx.product.create({
              data: {
                name: item.productName,
                description: `Sparepart dari katalog wizard`,
                price: item.unitPrice,
                stock: 999, // Catalog items have unlimited virtual stock
                minimumStock: 0,
                sku: `CATALOG-${item.productId}`,
                categoryId: defaultCategory.id,
                isActive: true,
              }
            });
          }

          computedTotal += item.unitPrice * item.quantity;
          resolvedItems.push({
            ...item,
            productId: catalogProduct.id,
            unitPrice: item.unitPrice,
            product: catalogProduct,
            isDbProduct: false,
          });
        } else {
          throw new Error(`Produk ${item.productId} tidak ditemukan`);
        }
      }

      // Create order
      const newOrder = await tx.order.create({
        data: {
          customerId: isAssisted ? null : session.userId,
          customerName: isAssisted ? customerName : session.name,
          customerPhone: isAssisted ? customerPhone : null,
          total: total || computedTotal,
          status: 'pending',
          items: {
            create: resolvedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
            }))
          }
        }
      });

      // Update inventory only for DB products
      for (const update of inventoryUpdates) {
        await tx.product.update({
          where: { id: update.productId },
          data: { stock: { decrement: update.quantity } }
        });

        await tx.inventoryMovement.create({
          data: {
            productId: update.productId,
            previousStock: update.previousStock,
            change: -update.quantity,
            currentStock: update.previousStock - update.quantity,
            type: 'sale',
            userId: session.userId,
          }
        });
      }

      return newOrder;
    });

    // Notify front-desk cashiers first; fallback to admin if no cashier account exists
    const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
    const recipients = cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
    if (recipients.length > 0) {
      const orderName = isAssisted ? customerName : session.name;
      await prisma.notification.createMany({
        data: recipients.map((rec) => ({
          recipientId: rec.id,
          type: 'NEW_ORDER',
          title: isAssisted ? 'Pesanan Walk-in' : 'Pesanan Baru Online',
          message: `Pesanan ${isAssisted ? 'walk-in' : 'online'} senilai Rp ${(order.total || 0).toLocaleString('id-ID')} dari ${orderName}`,
          targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/orders' : '/dashboard/admin/orders',
        })),
      });
    }

    // Notify buyer
    if (!isAssisted && session.userId) {
      await prisma.notification.create({
        data: {
          recipientId: session.userId,
          type: 'ORDER_CREATED',
          title: 'Pesanan Berhasil Dibuat',
          message: `Pesanan senilai Rp ${(order.total || 0).toLocaleString('id-ID')} telah dibuat. Menunggu konfirmasi kasir bengkel.`,
          targetUrl: '/account/orders',
        }
      });
    }

    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    console.error("Order Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
