import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession, verifyPassword, hashPassword } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        createdAt: true,
        profile: {
          select: { address: true, avatar: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let roleStats: Record<string, any> = {};

    if (user.role === 'buyer') {
      const [orders, bookingsCount, feedbackCount, unreadNotifications] = await Promise.all([
        prisma.order.findMany({
          where: { customerId: user.id },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            receiptNumber: true,
            total: true,
            status: true,
            createdAt: true,
          },
        }),
        prisma.booking.count({ where: { customerId: user.id } }),
        prisma.customerFeedback.count({ where: { customerId: user.id } }),
        prisma.notification.count({ where: { recipientId: user.id, readAt: null } }),
      ]);

      const nonCancelled = orders.filter((o) => o.status !== 'cancelled');
      const totalSpent = nonCancelled.reduce((s, o) => s + (o.total || 0), 0);

      roleStats = {
        totalOrders: orders.length,
        completedOrders: orders.filter((o) => o.status === 'completed').length,
        totalSpent,
        totalBookings: bookingsCount,
        feedbackCount,
        unreadNotifications,
        recentOrders: orders.slice(0, 4),
      };
    } else if (user.role === 'cashier') {
      const [
        todayOrders,
        pendingOrdersCount,
        pendingBookingsCount,
        stockReportsCount,
        perfReportsCount,
        unreadNotifications,
      ] = await Promise.all([
        prisma.order.findMany({
          where: { createdAt: { gte: today }, status: { not: 'cancelled' } },
          select: { total: true, receiptNumber: true },
        }),
        prisma.order.count({
          where: { status: { in: ['pending', 'confirmed', 'processing', 'ready'] } },
        }),
        prisma.booking.count({
          where: { status: { in: ['requested', 'confirmed'] } },
        }),
        prisma.stockReport.count({ where: { cashierId: user.id } }),
        prisma.workerPerformanceReport.count({ where: { cashierId: user.id } }),
        prisma.notification.count({ where: { recipientId: user.id, readAt: null } }),
      ]);

      roleStats = {
        todayTransactions: todayOrders.length,
        todayRevenue: todayOrders.reduce((s, o) => s + (o.total || 0), 0),
        pendingOrdersCount,
        pendingBookingsCount,
        stockReportsCount,
        perfReportsCount,
        unreadNotifications,
      };
    } else if (user.role === 'admin') {
      const [
        todayOrders,
        totalProducts,
        outOfStockUninspected,
        orderedPlansCount,
        pendingStockReports,
        unreviewedPerfReports,
        newFeedbackCount,
        staffCount,
        recentAudits,
      ] = await Promise.all([
        prisma.order.findMany({
          where: { createdAt: { gte: today }, status: { not: 'cancelled' } },
          select: { total: true },
        }),
        prisma.product.count({ where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' } } }),
        prisma.product.count({
          where: {
            isActive: true,
            sku: { not: 'JASA-SERVIS-POS' },
            stock: { lte: 0 },
            stockInspectionStatus: 'uninspected',
          },
        }),
        prisma.purchasePlan.count({ where: { status: 'ordered' } }),
        prisma.stockReport.count({ where: { status: 'pending' } }),
        prisma.workerPerformanceReport.count({ where: { adminReviewed: false } }),
        prisma.customerFeedback.count({ where: { status: 'new' } }),
        prisma.user.count({ where: { role: { in: ['admin', 'cashier'] } } }),
        prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 5,
          select: { id: true, action: true, entity: true, details: true, createdAt: true },
        }),
      ]);

      roleStats = {
        todayRevenue: todayOrders.reduce((s, o) => s + (o.total || 0), 0),
        todayTransactions: todayOrders.length,
        totalProducts,
        outOfStockUninspected,
        orderedPlansCount,
        pendingStockReports,
        unreviewedPerfReports,
        newFeedbackCount,
        staffCount,
        recentAudits,
      };
    }

    return NextResponse.json({ user, roleStats });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, email, address, currentPassword, newPassword } = body;

    // Password change flow
    if (newPassword !== undefined) {
      if (!currentPassword || typeof newPassword !== 'string' || newPassword.length < 6) {
        return NextResponse.json(
          { error: 'Password lama wajib diisi dan password baru minimal 6 karakter' },
          { status: 400 }
        );
      }

      const existingUser = await prisma.user.findUnique({ where: { id: session.userId } });
      if (!existingUser) {
        return NextResponse.json({ error: 'Akun tidak ditemukan' }, { status: 404 });
      }

      const validCurrent = await verifyPassword(currentPassword, existingUser.password);
      if (!validCurrent) {
        return NextResponse.json({ error: 'Password saat ini tidak sesuai' }, { status: 400 });
      }

      const nextHash = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: session.userId },
        data: { password: nextHash },
      });

      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          action: 'CHANGE_PASSWORD',
          entity: 'User',
          entityId: session.userId,
          details: 'User changed password from profile page',
        },
      });

      return NextResponse.json({ success: true, message: 'Password berhasil diperbarui!' });
    }

    // Profile info update flow
    if (name !== undefined && name.trim().length < 2) {
      return NextResponse.json({ error: 'Nama minimal 2 karakter' }, { status: 400 });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Format email tidak valid' }, { status: 400 });
    }

    if (email) {
      const existing = await prisma.user.findFirst({
        where: {
          email,
          id: { not: session.userId },
        },
      });
      if (existing) {
        return NextResponse.json({ error: 'Email sudah digunakan akun lain' }, { status: 400 });
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        ...(name !== undefined && { name: name.trim() }),
        ...(email !== undefined && { email: email || null }),
      },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        role: true,
      },
    });

    if (address !== undefined) {
      await prisma.profile.upsert({
        where: { userId: session.userId },
        update: { address: address || null },
        create: { userId: session.userId, address: address || null },
      });
    }

    return NextResponse.json({ success: true, user: updated });
  } catch (error: any) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: error.message || 'Gagal memperbarui profil' }, { status: 500 });
  }
}
