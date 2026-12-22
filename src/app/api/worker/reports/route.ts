import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'worker') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { category, title, description, priority } = body;

    if (!category || !title || !description) {
      return NextResponse.json({ error: 'Semua field wajib diisi' }, { status: 400 });
    }

    const report = await prisma.report.create({
      data: {
        workerId: session.userId,
        category,
        title,
        description,
        priority: priority || 'medium',
        status: 'new',
      }
    });

    // Notify admins; also notify cashiers when stock sparepart at rack is empty
    const isStockIssue = category.toLowerCase().includes('stok') || category.toLowerCase().includes('sparepart');
    const recipients = await prisma.user.findMany({
      where: { role: { in: isStockIssue ? ['admin', 'cashier'] : ['admin'] } },
    });
    if (recipients.length > 0) {
      await prisma.notification.createMany({
        data: recipients.map((rec) => ({
          recipientId: rec.id,
          type: 'WORKER_REPORT',
          title: `Laporan Mekanik: ${title}`,
          message: `${session.name} melaporkan ${category} (${priority})`,
          targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/notifications' : '/dashboard/admin/notifications',
          priority: priority === 'urgent' ? 'high' : 'normal',
        })),
      });
    }

    return NextResponse.json({ success: true, report });
  } catch (error) {
    console.error("Report Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
