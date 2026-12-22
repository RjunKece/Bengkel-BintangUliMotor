import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workLogs = await prisma.workLog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { worker: { select: { name: true } }, booking: true },
    });

    return NextResponse.json({ workLogs });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { workLogId, action, rejectReason } = body;

    if (!workLogId || !['validated', 'rejected'].includes(action)) {
      return NextResponse.json({ error: 'Data validasi tidak valid' }, { status: 400 });
    }

    if (action === 'rejected' && !rejectReason?.trim()) {
      return NextResponse.json({ error: 'Alasan penolakan wajib diisi' }, { status: 400 });
    }

    const workLog = await prisma.workLog.update({
      where: { id: workLogId },
      data: {
        status: action,
        rejectReason: action === 'rejected' ? rejectReason.trim() : null,
      },
    });

    await prisma.notification.create({
      data: {
        recipientId: workLog.workerId,
        type: action === 'validated' ? 'WORK_VALIDATED' : 'WORK_REJECTED',
        title: action === 'validated' ? 'Pekerjaan Disetujui Kasir' : 'Pekerjaan Ditolak Kasir',
        message:
          action === 'validated'
            ? `Pekerjaan "${workLog.workType}" telah diverifikasi kasir (${session.name}).`
            : `Pekerjaan "${workLog.workType}" perlu diperbaiki: ${rejectReason}`,
        targetUrl: '/dashboard/worker/work-logs',
        priority: action === 'rejected' ? 'high' : 'normal',
      },
    });

    // Bila kasir menolak pekerjaan, beri jejak notifikasi audit ke Admin bila perlu pengawasan
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: action === 'validated' ? 'CASHIER_VALIDATE_WORK' : 'CASHIER_REJECT_WORK',
        entity: 'WorkLog',
        entityId: workLogId,
        details: action === 'rejected' ? `Rejected by ${session.name}: ${rejectReason}` : `Validated by ${session.name}`,
      },
    });

    return NextResponse.json({ success: true, workLog });
  } catch (error) {
    console.error('Cashier Validation Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
