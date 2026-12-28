import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

const VALID_STATUSES = [
  'pending_wa_confirm',
  'pending',
  'confirmed',
  'processing',
  'ready',
  'completed',
  'cancelled',
] as const;

const STATUS_NOTIF_COPY: Record<string, { title: string; message: string; priority: string }> = {
  confirmed: {
    title: 'Pesanan Dikonfirmasi Kasir',
    message: 'Pesanan onderdil Anda sudah dikonfirmasi Kasir dan sedang masuk antrean penyiapan di rak.',
    priority: 'normal',
  },
  processing: {
    title: 'Onderdil Sedang Disiapkan',
    message: 'Tim bengkel sedang mengambil dan mengecek kelengkapan suku cadang pesanan Anda.',
    priority: 'normal',
  },
  ready: {
    title: 'Pesanan Siap Diambil di Bengkel!',
    message: 'Onderdil pesanan Anda sudah siap di rak kasir Bengkel Bintang Uli Motor. Silakan datang untuk mengambilnya.',
    priority: 'high',
  },
  completed: {
    title: 'Pesanan Selesai & Lunas',
    message: 'Terima kasih telah berbelanja onderdil di Bengkel Bintang Uli Motor!',
    priority: 'normal',
  },
  cancelled: {
    title: 'Pesanan Dibatalkan',
    message: 'Pesanan onderdil Anda telah dibatalkan oleh kasir bengkel. Hubungi bengkel jika ada pertanyaan.',
    priority: 'high',
  },
};

export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status } = body;

    if (!id || !status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Data pesanan atau status tidak valid' }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { product: true } } },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
    }

    // Proteksi keamanan kasir: pesanan yang sudah lunas tidak dapat dibatalkan sepihak oleh kasir
    if (existing.status === 'completed' && status !== 'completed' && session.role === 'cashier') {
      return NextResponse.json(
        { error: 'Pesanan yang sudah selesai/lunas hanya dapat diubah oleh Pemilik/Admin' },
        { status: 403 }
      );
    }

    const order = await prisma.$transaction(async (tx) => {
      // Guest pre-orders didn't lock stock on submission; reserve stock once Cashier confirms
      if (
        existing.status === 'pending_wa_confirm' &&
        ['confirmed', 'processing', 'ready', 'completed'].includes(status)
      ) {
        for (const item of existing.items) {
          if (!item.product || item.product.sku === 'JASA-SERVIS-POS') continue;
          if (item.product.stock < item.quantity) {
            throw new Error(`Stok ${item.product.name} tidak mencukupi (tersisa ${item.product.stock})`);
          }
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
          await tx.inventoryMovement.create({
            data: {
              productId: item.productId,
              previousStock: item.product.stock,
              change: -item.quantity,
              currentStock: item.product.stock - item.quantity,
              type: 'sale',
              userId: session.userId,
            },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: { status },
      });
    });

    if (order.customerId && STATUS_NOTIF_COPY[status]) {
      const code = `#${order.id.slice(-6).toUpperCase()}`;
      const copy = STATUS_NOTIF_COPY[status];
      await prisma.notification.create({
        data: {
          recipientId: order.customerId,
          type: `ORDER_${status.toUpperCase()}`,
          title: `${copy.title} (${code})`,
          message: copy.message,
          targetUrl: '/account/orders',
          priority: copy.priority,
        },
      });
    }

    // Bila kasir membatalkan pesanan aktif, kirim peringatan audit ke Admin
    if (status === 'cancelled' && session.role === 'cashier') {
      const admins = await prisma.user.findMany({ where: { role: 'admin' } });
      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map((admin) => ({
            recipientId: admin.id,
            type: 'ORDER_CANCELLED_BY_CASHIER',
            title: `Peringatan: Pesanan #${order.id.slice(-6).toUpperCase()} Dibatalkan Kasir`,
            message: `${session.name} membatalkan pesanan senilai Rp ${order.total.toLocaleString('id-ID')}.`,
            targetUrl: '/dashboard/admin/orders',
            priority: 'high',
          })),
        });
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CASHIER_UPDATE_ORDER_STATUS',
        entity: 'Order',
        entityId: id,
        details: `${existing.status} -> ${status}`,
      },
    });

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Cashier Update Order Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
