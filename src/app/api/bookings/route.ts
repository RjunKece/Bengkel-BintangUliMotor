import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import {
  normalizeIndoPhone,
  getClientIp,
  checkSlidingRateLimit,
  buildWorkshopWhatsAppUrl,
} from '@/lib/guestGuard';

export async function POST(req: Request) {
  try {
    const session = await verifySession();

    const body = await req.json();
    const { customerName, customerPhone, vehicle, date, time, serviceType, complaint, notes } = body;

    if (!customerName || !customerPhone || !vehicle || !date || !time || !serviceType) {
      return NextResponse.json({ error: 'Lengkapi nama, nomor WA, motor, jadwal, dan jenis layanan' }, { status: 400 });
    }

    const cleanName = String(customerName).trim();
    const validPhone = normalizeIndoPhone(String(customerPhone));
    if (cleanName.length < 2) {
      return NextResponse.json({ error: 'Nama minimal 2 karakter' }, { status: 400 });
    }
    if (!validPhone) {
      return NextResponse.json(
        { error: 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxx)' },
        { status: 400 }
      );
    }

    if (!session) {
      const ip = getClientIp(req);
      const ipLimit = checkSlidingRateLimit(`guest-booking-ip:${ip}`, 15, 15 * 60 * 1000);
      const phoneLimit = checkSlidingRateLimit(`guest-booking-phone:${validPhone}`, 4, 15 * 60 * 1000);
      if (!ipLimit.allowed || !phoneLimit.allowed) {
        const retrySec = Math.max(ipLimit.retryAfterSec, phoneLimit.retryAfterSec);
        return NextResponse.json(
          {
            error: `Terlalu banyak pengiriman jadwal. Coba lagi dalam ${Math.ceil(retrySec / 60)} menit atau hubungi WhatsApp bengkel.`,
          },
          { status: 429 }
        );
      }
    }

    const booking = await prisma.booking.create({
      data: {
        customerId: session?.userId || null,
        customerName: cleanName,
        customerPhone: validPhone,
        vehicle: String(vehicle).trim(),
        date: new Date(date),
        time: String(time).trim(),
        serviceType: String(serviceType).trim(),
        complaint: complaint ? String(complaint).trim() : null,
        notes: notes ? String(notes).trim() : null,
        status: 'requested',
      },
    });

    // Notify cashiers about new booking (fallback to admins if no cashier exists)
    const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
    const recipients = cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
    const notificationData = recipients.map((rec) => ({
      recipientId: rec.id,
      type: 'NEW_BOOKING',
      title: 'Jadwal Layanan Baru',
      message: `Permintaan layanan dari ${cleanName} (${validPhone}) untuk ${vehicle} (${serviceType})`,
      priority: 'normal',
      targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/requests?tab=services' : '/dashboard/admin/bookings',
    }));

    if (notificationData.length > 0) {
      await prisma.notification.createMany({ data: notificationData });
    }

    const waText = [
      `Halo Bengkel Bintang Uli Motor, saya ingin konfirmasi jadwal layanan:`,
      `Nama: ${cleanName}`,
      `No. WA: ${validPhone}`,
      `Motor: ${vehicle}`,
      `Tanggal & Jam: ${date} pukul ${time}`,
      `Layanan: ${serviceType}`,
      complaint ? `Keluhan: ${complaint}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return NextResponse.json({
      success: true,
      booking,
      whatsappUrl: buildWorkshopWhatsAppUrl(waText),
    });
  } catch (error) {
    console.error('Booking Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !['admin', 'cashier'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookings = await prisma.booking.findMany({
      orderBy: { date: 'desc' },
      include: { worker: true },
    });

    return NextResponse.json({ bookings });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
