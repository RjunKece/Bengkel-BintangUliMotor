import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { getWeekBounds, toWibDateKey } from '@/lib/performanceLedger';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const todayKey = toWibDateKey(new Date());
    const currentWeek = getWeekBounds(todayKey);

    const [employees, ledgers] = await Promise.all([
      prisma.workshopEmployee.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      }),
      prisma.weeklyPayrollLedger.findMany({
        orderBy: [{ weekStart: 'desc' }, { workerName: 'asc' }],
        take: 80,
        include: {
          entries: {
            orderBy: [{ periodDate: 'asc' }, { createdAt: 'asc' }],
            include: { cashier: { select: { name: true } } },
          },
        },
      }),
    ]);

    return NextResponse.json({ todayKey, currentWeek, employees, ledgers });
  } catch (error) {
    console.error('Admin Performance GET Error:', error);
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
    const {
      action,
      ledgerId,
      reportId,
      adminServiceFee,
      adminDailyAdj,
      adminDailyNote,
      adminNote,
      baseWeeklySalary,
      adminAdjustment,
      adjustmentNote,
    } = body;

    // Action 1: Admin determines / updates the service fee for a specific job entry!
    // Automatically updates the entry to "priced" & notifies Cashier so it reflects on the employee's page!
    if (action === 'set_job_fee') {
      if (!reportId) {
        return NextResponse.json({ error: 'ID pekerjaan wajib diisi' }, { status: 400 });
      }
      const existing = await prisma.workerPerformanceReport.findUnique({
        where: { id: reportId },
        include: { ledger: true },
      });
      if (!existing) {
        return NextResponse.json({ error: 'Catatan pekerjaan tidak ditemukan' }, { status: 404 });
      }
      if (existing.ledger?.status === 'paid') {
        return NextResponse.json(
          { error: 'Minggu ini sudah di-ACC & bayar gaji. Data terkunci permanen!' },
          { status: 403 }
        );
      }

      const feeVal = Math.max(0, parseFloat(adminServiceFee) || 0);
      const adjVal = adminDailyAdj !== undefined ? parseFloat(adminDailyAdj) || 0 : existing.adminDailyAdj;

      const updated = await prisma.workerPerformanceReport.update({
        where: { id: reportId },
        data: {
          adminServiceFee: feeVal,
          feeStatus: 'priced',
          dailyPayTotal: feeVal,
          adminDailyAdj: adjVal,
          adminDailyNote: adminDailyNote !== undefined ? adminDailyNote?.trim() || null : existing.adminDailyNote,
          adminNote: adminNote !== undefined ? adminNote?.trim() || null : existing.adminNote,
          adminReviewed: true,
          reviewedAt: new Date(),
        },
        include: { cashier: { select: { name: true } } },
      });

      await prisma.notification.create({
        data: {
          recipientId: existing.cashierId,
          type: 'ADMIN_SET_JOB_FEE',
          title: `Biaya Jasa Ditetapkan: ${existing.workerName}`,
          message: `Admin menetapkan jasa Rp ${feeVal.toLocaleString('id-ID')} untuk pekerjaan "${existing.workTitle || existing.summary}".`,
          targetUrl: '/dashboard/cashier/performance',
          priority: 'normal',
        },
      });

      await prisma.auditLog.create({
        data: {
          userId: session.userId,
          action: 'ADMIN_SET_JOB_FEE',
          entity: 'WorkerPerformanceReport',
          entityId: reportId,
          details: `${existing.workerName}: "${existing.workTitle || existing.summary}" -> Rp ${feeVal.toLocaleString('id-ID')}`,
        },
      });

      return NextResponse.json({ success: true, entry: updated });
    }

    // Action 2: Admin adjusts weekly bonus / deduction / base salary (blocked if paid)
    if (action === 'adjust_week') {
      if (!ledgerId) {
        return NextResponse.json({ error: 'ID buku mingguan wajib diisi' }, { status: 400 });
      }
      const ledger = await prisma.weeklyPayrollLedger.findUnique({ where: { id: ledgerId } });
      if (!ledger) {
        return NextResponse.json({ error: 'Buku mingguan tidak ditemukan' }, { status: 404 });
      }
      if (ledger.status === 'paid') {
        return NextResponse.json(
          { error: 'Buku mingguan ini sudah di-ACC & dibayar. Tidak bisa diubah lagi!' },
          { status: 403 }
        );
      }

      const updated = await prisma.weeklyPayrollLedger.update({
        where: { id: ledgerId },
        data: {
          ...(baseWeeklySalary !== undefined && {
            baseWeeklySalary: Math.max(0, parseFloat(baseWeeklySalary) || 0),
          }),
          ...(adminAdjustment !== undefined && {
            adminAdjustment: parseFloat(adminAdjustment) || 0,
          }),
          ...(adjustmentNote !== undefined && {
            adjustmentNote: adjustmentNote?.trim() || null,
          }),
        },
        include: {
          entries: {
            orderBy: [{ periodDate: 'asc' }, { createdAt: 'asc' }],
            include: { cashier: { select: { name: true } } },
          },
        },
      });

      return NextResponse.json({ success: true, ledger: updated });
    }

    // Action 3: Admin ACC & Bayar Gaji Mingguan (Locks the week permanently!)
    if (action === 'acc_pay') {
      if (!ledgerId) {
        return NextResponse.json({ error: 'ID buku mingguan wajib diisi' }, { status: 400 });
      }
      const ledger = await prisma.weeklyPayrollLedger.findUnique({
        where: { id: ledgerId },
        include: { entries: true },
      });
      if (!ledger) {
        return NextResponse.json({ error: 'Buku mingguan tidak ditemukan' }, { status: 404 });
      }
      if (ledger.status === 'paid') {
        return NextResponse.json({ error: 'Gaji minggu ini sudah pernah di-ACC.' }, { status: 400 });
      }

      const now = new Date();
      const entriesTotal = ledger.entries.reduce(
        (s, e) => s + (e.adminServiceFee || e.dailyPayTotal || 0) + (e.adminDailyAdj || 0),
        0
      );
      const grandPay = Math.max(
        0,
        (ledger.baseWeeklySalary || 0) + entriesTotal + (ledger.adminAdjustment || 0)
      );

      const approvedLedger = await prisma.$transaction(async (tx) => {
        await tx.workerPerformanceReport.updateMany({
          where: { ledgerId: ledger.id },
          data: {
            adminReviewed: true,
            reviewedAt: now,
          },
        });

        const upd = await tx.weeklyPayrollLedger.update({
          where: { id: ledger.id },
          data: {
            status: 'paid',
            approvedById: session.userId,
            approvedByName: session.name,
            approvedAt: now,
          },
          include: {
            entries: {
              orderBy: [{ periodDate: 'asc' }, { createdAt: 'asc' }],
              include: { cashier: { select: { name: true } } },
            },
          },
        });

        const cashiers = await tx.user.findMany({ where: { role: 'cashier' } });
        if (cashiers.length > 0) {
          await tx.notification.createMany({
            data: cashiers.map((c) => ({
              recipientId: c.id,
              type: 'WEEKLY_PAYROLL_APPROVED',
              title: `Gaji Mingguan Di-ACC Admin (${ledger.workerName})`,
              message: `Buku minggu ${ledger.weekKey} (${ledger.workerName}) senilai Rp ${grandPay.toLocaleString('id-ID')} sudah di-ACC & dikunci permanen.`,
              targetUrl: '/dashboard/cashier/performance',
              priority: 'normal',
            })),
          });
        }

        await tx.auditLog.create({
          data: {
            userId: session.userId,
            action: 'ACC_WEEKLY_PAYROLL',
            entity: 'WeeklyPayrollLedger',
            entityId: ledger.id,
            details: `ACC & Locked ${ledger.workerName} (${ledger.weekKey}), Total=Rp ${grandPay.toLocaleString('id-ID')}`,
          },
        });

        return upd;
      });

      return NextResponse.json({ success: true, ledger: approvedLedger });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (error) {
    console.error('Admin Performance PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
