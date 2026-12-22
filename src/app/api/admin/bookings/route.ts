import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

const VALID_STATUSES = ['requested', 'confirmed', 'in_progress', 'completed', 'cancelled'] as const;

const BOOKING_NOTIF_COPY: Record<string, { title: string; message: string; priority: string }> = {
  confirmed: {
    title: 'Jadwal Servis Dikonfirmasi',
    message: 'Booking servis Anda telah dikonfirmasi oleh Bengkel Bintang Uli Motor. Mohon datang sesuai jadwal.',
    priority: 'normal',
  },
  in_progress: {
    title: 'Motor Sedang Ditangani Mekanik',
    message: 'Motor Anda sudah masuk ke area pengerjaan Pit Stop bengkel kami.',
    priority: 'normal',
  },
  completed: {
    title: 'Servis Motor Selesai!',
    message: 'Pengerjaan servis motor Anda telah selesai. Silakan cek kendaraan di bengkel.',
    priority: 'high',
  },
  cancelled: {
    title: 'Booking Servis Dibatalkan',
    message: 'Jadwal booking servis Anda dibatalkan. Silakan hubungi WhatsApp bengkel untuk penjadwalan ulang.',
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
    const { id, status, workerId } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID booking wajib diisi' }, { status: 400 });
    }

    if (status !== undefined && !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Status booking tidak valid' }, { status: 400 });
    }

    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Booking tidak ditemukan' }, { status: 404 });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(workerId !== undefined ? { workerId: workerId || null } : {}),
      },
      include: { worker: { select: { id: true, name: true } } },
    });

    // Notify customer on status update
    if (status && status !== existing.status && updated.customerId && BOOKING_NOTIF_COPY[status]) {
      const copy = BOOKING_NOTIF_COPY[status];
      await prisma.notification.create({
        data: {
          recipientId: updated.customerId,
          type: `BOOKING_${status.toUpperCase()}`,
          title: `${copy.title} (${updated.vehicle})`,
          message: copy.message,
          targetUrl: '/account/bookings',
          priority: copy.priority,
        },
      });
    }

    // Notify assigned worker if worker changed
    if (workerId && workerId !== existing.workerId) {
      await prisma.notification.create({
        data: {
          recipientId: workerId,
          type: 'BOOKING_ASSIGNED',
          title: `Tugas Servis Baru: ${updated.vehicle}`,
          message: `Admin menugaskan Anda menangani servis "${updated.serviceType}" milik ${updated.customerName}.`,
          targetUrl: `/dashboard/worker/bookings`,
          priority: 'high',
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'UPDATE_BOOKING',
        entity: 'Booking',
        entityId: id,
        details: `status=${updated.status}, workerId=${updated.workerId || 'none'}`,
      },
    });

    return NextResponse.json({ success: true, booking: updated });
  } catch (error) {
    console.error('Admin Update Booking Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
