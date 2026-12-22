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
    const { date, workType, customerName, vehicleName, description, partsUsed, duration, notes, source, bookingId, status } = body;

    if (!description || !workType) {
      return NextResponse.json({ error: 'Deskripsi dan jenis pekerjaan wajib diisi' }, { status: 400 });
    }

    const workLog = await prisma.workLog.create({
      data: {
        workerId: session.userId,
        bookingId: bookingId || null,
        date: new Date(date || new Date()),
        workType,
        customerName: customerName || null,
        vehicleName: vehicleName || null,
        description,
        partsUsed: partsUsed || null,
        duration: duration || null,
        notes: notes || null,
        source: source || 'online',
        status: status || 'draft',
      }
    });

    // If submitted, notify cashiers first (fallback to admins if no cashier exists)
    if (status === 'submitted') {
      const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
      const recipients = cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
      if (recipients.length > 0) {
        await prisma.notification.createMany({
          data: recipients.map((rec) => ({
            recipientId: rec.id,
            type: 'WORK_SUBMITTED',
            title: 'Pekerjaan Selesai Siap Diverifikasi & Ditagih',
            message: `${session.name} mengirim pekerjaan: ${workType}`,
            targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/validation' : '/dashboard/admin/validation',
            priority: 'normal',
          })),
        });
      }
    }

    return NextResponse.json({ success: true, workLog });
  } catch (error) {
    console.error("WorkLog Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await verifySession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const where = session.role === 'worker' ? { workerId: session.userId } : {};
    const workLogs = await prisma.workLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { worker: { select: { name: true } } },
    });

    return NextResponse.json({ workLogs });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || (session.role !== 'worker' && session.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, status, description, partsUsed, duration, notes } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID workLog wajib disertakan' }, { status: 400 });
    }

    const existing = await prisma.workLog.findUnique({ where: { id } });
    if (!existing || (session.role === 'worker' && existing.workerId !== session.userId)) {
      return NextResponse.json({ error: 'Catatan pekerjaan tidak ditemukan atau tidak memiliki akses' }, { status: 403 });
    }

    const updated = await prisma.workLog.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(description ? { description } : {}),
        ...(partsUsed !== undefined ? { partsUsed } : {}),
        ...(duration !== undefined ? { duration: duration ? parseInt(duration) : null } : {}),
        ...(notes !== undefined ? { notes } : {}),
      },
    });

    if (status === 'submitted') {
      const cashiers = await prisma.user.findMany({ where: { role: 'cashier' } });
      const recipients = cashiers.length > 0 ? cashiers : await prisma.user.findMany({ where: { role: 'admin' } });
      if (recipients.length > 0) {
        await prisma.notification.createMany({
          data: recipients.map((rec) => ({
            recipientId: rec.id,
            type: 'WORK_SUBMITTED',
            title: 'Pekerjaan Baru Siap Diverifikasi & Ditagih',
            message: `${session.name} mengirim pekerjaan: ${existing.workType}`,
            targetUrl: rec.role === 'cashier' ? '/dashboard/cashier/validation' : '/dashboard/admin/validation',
            priority: 'normal',
          })),
        });
      }
    }

    return NextResponse.json({ success: true, workLog: updated });
  } catch (error) {
    console.error("Patch WorkLog Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
