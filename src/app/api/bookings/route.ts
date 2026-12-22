import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    
    // Allow guest bookings? PRD implies buyer should be authenticated to see dashboard, but booking can be public.
    // If not authenticated, we'll store customerId as null but require customerName and phone.

    const body = await req.json();
    const { customerName, customerPhone, vehicle, date, time, serviceType, complaint, notes } = body;

    if (!customerName || !customerPhone || !vehicle || !date || !time || !serviceType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const booking = await prisma.booking.create({
      data: {
        customerId: session?.userId || null,
        customerName,
        customerPhone,
        vehicle,
        date: new Date(date),
        time,
        serviceType,
        complaint,
        notes,
        status: 'requested',
      }
    });

    // Notify cashiers about new booking (fallback to admins if no cashier exists)
    const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
    const recipients = cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
    const notificationData = recipients.map((rec) => ({
      recipientId: rec.id,
      type: 'NEW_BOOKING',
      title: 'Booking Baru',
      message: `Booking service dari ${customerName} untuk ${vehicle}`,
      priority: 'normal',
      targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/bookings' : '/dashboard/admin/bookings',
    }));

    if (notificationData.length > 0) {
      await prisma.notification.createMany({ data: notificationData });
    }

    return NextResponse.json({ success: true, booking });
  } catch (error) {
    console.error("Booking Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['admin', 'cashier'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const bookings = await prisma.booking.findMany({
      orderBy: { date: 'desc' },
      include: { worker: true }
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
