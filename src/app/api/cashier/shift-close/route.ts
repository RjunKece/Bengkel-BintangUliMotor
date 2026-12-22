import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const { notes = '' } = body;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrders, validatedToday, completedBookingsToday] = await Promise.all([
      prisma.order.findMany({
        where: { createdAt: { gte: today }, status: { not: 'cancelled' } },
        select: { total: true, status: true },
      }),
      prisma.workLog.count({
        where: { updatedAt: { gte: today }, status: 'validated' },
      }),
      prisma.booking.count({
        where: { updatedAt: { gte: today }, status: 'completed' },
      }),
    ]);

    const totalRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
    const completedOrdersCount = todayOrders.filter((o) => o.status === 'completed').length;

    const admins = await prisma.user.findMany({ where: { role: 'admin' } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          recipientId: admin.id,
          type: 'SHIFT_CLOSED',
          title: `Laporan Tutup Shift Kasir (${session.name})`,
          message: `Omzet hari ini: Rp ${totalRevenue.toLocaleString('id-ID')} (${completedOrdersCount} nota lunas, ${completedBookingsToday} servis selesai, ${validatedToday} log kerja valid).${notes ? ` Catatan: ${notes}` : ''}`,
          targetUrl: '/dashboard/admin',
          priority: 'high',
        })),
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CASHIER_SHIFT_CLOSE',
        entity: 'Order',
        entityId: session.userId,
        details: `Shift closed: Rp ${totalRevenue.toLocaleString('id-ID')}, Orders=${completedOrdersCount}, Servis=${completedBookingsToday}`,
      },
    });

    return NextResponse.json({
      success: true,
      summary: { totalRevenue, completedOrdersCount, completedBookingsToday, validatedToday },
    });
  } catch (error) {
    console.error('Shift Close Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
