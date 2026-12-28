import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { toWibDateKey } from '@/lib/performanceLedger';

// Cashier reads all products, stock update reports, and 1-day sales history
export async function GET(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const todayKey = toWibDateKey(new Date());
    const dateParam = searchParams.get('date');
    const dateKey =
      dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : todayKey;

    const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
    const dayStart = new Date(Date.UTC(y, m - 1, d, 0, 0, 0, 0) - 7 * 3600 * 1000);
    const dayEnd = new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999) - 7 * 3600 * 1000);

    const [products, reports, dailySales] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' } },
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
        orderBy: [{ stock: 'asc' }, { name: 'asc' }],
      }),
      prisma.stockReport.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: {
          product: {
            select: {
              id: true,
              name: true,
              sku: true,
              stock: true,
              minimumStock: true,
              stockInspectionStatus: true,
              orderedQuantity: true,
              lastInspectedAt: true,
            },
          },
          cashier: { select: { name: true } },
          reviewer: { select: { name: true } },
        },
      }),
      prisma.order.findMany({
        where: {
          createdAt: { gte: dayStart, lte: dayEnd },
          status: { not: 'cancelled' },
        },
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, phone: true } },
          items: {
            include: {
              product: {
                include: {
                  category: true,
                  compatibleMotorcycles: {
                    include: { brand: true, transmission: true },
                  },
                },
              },
            },
          },
        },
      }),
    ]);

    const totalRevenue = dailySales.reduce((s, o) => s + (o.total || 0), 0);
    const cashTotal = dailySales
      .filter((o) => o.paymentMethod === 'Tunai')
      .reduce((s, o) => s + (o.total || 0), 0);
    const qrisTotal = dailySales
      .filter((o) => o.paymentMethod === 'QRIS')
      .reduce((s, o) => s + (o.total || 0), 0);
    const transferTotal = dailySales
      .filter((o) => o.paymentMethod === 'Transfer')
      .reduce((s, o) => s + (o.total || 0), 0);
    const totalItemsSold = dailySales.reduce(
      (sum, o) =>
        sum +
        o.items
          .filter((it) => it.product?.sku !== 'JASA-SERVIS-POS')
          .reduce((s, it) => s + (it.quantity || 0), 0),
      0
    );

    return NextResponse.json({
      dateKey,
      todayKey,
      products,
      reports,
      dailySales,
      dailySummary: {
        totalOrders: dailySales.length,
        totalRevenue,
        cashTotal,
        qrisTotal,
        transferTotal,
        totalItemsSold,
      },
    });
  } catch (error) {
    console.error('Cashier Stock GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Cashier submits stock availability update / report for Admin confirmation
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { productId, reportedStatus, reportedStock, notes } = body;

    if (!productId || !['empty', 'low', 'available'].includes(reportedStatus)) {
      return NextResponse.json({ error: 'Produk dan status stok wajib dipilih' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      return NextResponse.json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    const stockQty = Math.max(0, parseInt(reportedStock) || 0);

    // If product isn't currently ordered, flag it as uninspected so Admin immediately checks it
    if (
      (reportedStatus === 'empty' || reportedStatus === 'low') &&
      product.stockInspectionStatus !== 'ordered'
    ) {
      await prisma.product.update({
        where: { id: productId },
        data: { stockInspectionStatus: 'uninspected' },
      });
    }

    const report = await prisma.stockReport.create({
      data: {
        productId,
        cashierId: session.userId,
        reportedStatus,
        reportedStock: stockQty,
        notes: notes?.trim() || null,
        status: 'pending',
      },
      include: {
        product: { select: { id: true, name: true, sku: true, stock: true, minimumStock: true } },
        cashier: { select: { name: true } },
      },
    });

    const statusLabel =
      reportedStatus === 'empty' ? 'HABIS (0)' : reportedStatus === 'low' ? 'MENIPIS' : 'TERSEDIA';

    // Notify Admins to confirm & edit stock in inventory
    const admins = await prisma.user.findMany({ where: { role: 'admin' } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          recipientId: admin.id,
          type: 'CASHIER_STOCK_REPORT',
          title: `Info Stok Kasir: ${product.name} (${statusLabel})`,
          message: `${session.name} melaporkan stok fisik ${product.name} = ${stockQty} pcs (${statusLabel}). Mohon konfirmasi & perbarui stok gudang.`,
          targetUrl: '/dashboard/admin/inventory',
          priority: reportedStatus === 'empty' ? 'high' : 'normal',
        })),
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CASHIER_REPORT_STOCK',
        entity: 'StockReport',
        entityId: report.id,
        details: `${product.name}: system=${product.stock}, reported=${stockQty} (${reportedStatus})`,
      },
    });

    return NextResponse.json({ success: true, report });
  } catch (error) {
    console.error('Cashier Stock POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
