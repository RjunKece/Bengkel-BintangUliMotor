import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

const VALID_STATUSES = ['pending', 'confirmed', 'processing', 'ready', 'completed', 'cancelled'] as const;

const STATUS_NOTIF_COPY: Record<string, { title: string; message: string; priority: string }> = {
  confirmed: {
    title: 'Pesanan Dikonfirmasi Kasir',
    message: 'Pesanan onderdil Anda sudah dikonfirmasi dan sedang masuk antrean penyiapan di rak.',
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
    message: 'Pesanan onderdil Anda telah dibatalkan oleh admin bengkel. Hubungi kasir jika ada pertanyaan.',
    priority: 'high',
  },
};

export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status } = body;

    if (!id || !status || !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Data pesanan atau status tidak valid' }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Pesanan tidak ditemukan' }, { status: 404 });
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status },
    });

    // Notify buyer if attached to a customer account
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

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'UPDATE_ORDER_STATUS',
        entity: 'Order',
        entityId: id,
        details: `${existing.status} -> ${status}`,
      },
    });

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('Admin Update Order Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
