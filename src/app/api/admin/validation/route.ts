import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';

// Validate work log (approve/reject)
export async function PUT(req: Request) {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { workLogId, action, rejectReason } = body;

    if (!workLogId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (action === 'rejected' && !rejectReason) {
      return NextResponse.json({ error: 'Alasan penolakan wajib diisi' }, { status: 400 });
    }

    const workLog = await prisma.workLog.update({
      where: { id: workLogId },
      data: {
        status: action,
        rejectReason: action === 'rejected' ? rejectReason : null,
      }
    });

    // Notify worker
    await prisma.notification.create({
      data: {
        recipientId: workLog.workerId,
        type: action === 'validated' ? 'WORK_VALIDATED' : 'WORK_REJECTED',
        title: action === 'validated' ? 'Pekerjaan Divalidasi' : 'Pekerjaan Ditolak',
        message: action === 'validated'
          ? `Pekerjaan "${workLog.workType}" telah divalidasi oleh admin`
          : `Pekerjaan "${workLog.workType}" ditolak: ${rejectReason}`,
        targetUrl: '/dashboard/worker/work-logs',
        priority: action === 'rejected' ? 'high' : 'normal',
      }
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: action === 'validated' ? 'VALIDATE_WORK' : 'REJECT_WORK',
        entity: 'WorkLog',
        entityId: workLogId,
        details: action === 'rejected' ? `Rejected: ${rejectReason}` : 'Validated',
      }
    });

    return NextResponse.json({ success: true, workLog });
  } catch (error) {
    console.error("Validation Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Get all submitted work logs for validation
export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const workLogs = await prisma.workLog.findMany({
      orderBy: { createdAt: 'desc' },
      include: { worker: { select: { name: true } }, booking: true },
    });

    return NextResponse.json({ workLogs });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
