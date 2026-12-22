import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'admin') {
      const feedbacks = await prisma.customerFeedback.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, phone: true } },
          repliedBy: { select: { name: true } },
        },
      });
      return NextResponse.json({ feedbacks });
    }

    // Buyer sees only their own feedback history
    const feedbacks = await prisma.customerFeedback.findMany({
      where: { customerId: session.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        repliedBy: { select: { name: true } },
      },
    });
    return NextResponse.json({ feedbacks });
  } catch (error) {
    console.error('Feedback GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    const body = await req.json();
    const { category, rating, message, customerName, customerPhone } = body;

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Pesan masukan atau timbal balik wajib diisi' }, { status: 400 });
    }

    let resolvedName = customerName?.trim() || 'Pelanggan Bengkel';
    let resolvedPhone = customerPhone?.trim() || null;

    if (session?.userId) {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { name: true, phone: true },
      });
      if (user) {
        resolvedName = user.name;
        resolvedPhone = user.phone;
      }
    }

    const parsedRating = Math.min(5, Math.max(1, parseInt(rating) || 5));

    const feedback = await prisma.customerFeedback.create({
      data: {
        customerId: session?.userId || null,
        customerName: resolvedName,
        customerPhone: resolvedPhone,
        category: category || 'Pelayanan Bengkel',
        rating: parsedRating,
        message: message.trim(),
        status: 'new',
      },
    });

    // Notify all Admins
    const admins = await prisma.user.findMany({ where: { role: 'admin' } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin) => ({
          recipientId: admin.id,
          type: 'CUSTOMER_FEEDBACK',
          title: `Masukan Pelanggan (${parsedRating}★) dari ${resolvedName}`,
          message: `[${feedback.category}] "${feedback.message.slice(0, 120)}${feedback.message.length > 120 ? '...' : ''}"`,
          targetUrl: '/dashboard/admin/feedback',
          priority: parsedRating <= 3 ? 'high' : 'normal',
        })),
      });
    }

    return NextResponse.json({ success: true, feedback });
  } catch (error) {
    console.error('Feedback POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, adminReply } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID masukan wajib diisi' }, { status: 400 });
    }

    const existing = await prisma.customerFeedback.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Masukan tidak ditemukan' }, { status: 404 });
    }

    const nextStatus = adminReply?.trim() ? 'replied' : status || 'read';

    const updated = await prisma.customerFeedback.update({
      where: { id },
      data: {
        status: nextStatus,
        ...(adminReply?.trim()
          ? {
              adminReply: adminReply.trim(),
              repliedById: session.userId,
              repliedAt: new Date(),
            }
          : {}),
      },
      include: { repliedBy: { select: { name: true } } },
    });

    if (adminReply?.trim() && existing.customerId) {
      await prisma.notification.create({
        data: {
          recipientId: existing.customerId,
          type: 'FEEDBACK_REPLIED',
          title: 'Balasan Admin untuk Masukan Anda',
          message: `${session.name}: "${adminReply.trim()}"`,
          targetUrl: '/account/feedback',
          priority: 'normal',
        },
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'REPLY_CUSTOMER_FEEDBACK',
        entity: 'CustomerFeedback',
        entityId: id,
        details: `Status=${nextStatus}`,
      },
    });

    return NextResponse.json({ success: true, feedback: updated });
  } catch (error) {
    console.error('Feedback PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
