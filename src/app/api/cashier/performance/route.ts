import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { getWeekBounds, toWibDateKey, parseWibDateKey } from '@/lib/performanceLedger';

export async function GET() {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const todayKey = toWibDateKey(now);
    const currentWeek = getWeekBounds(todayKey);

    const [employees, ledgers, products] = await Promise.all([
      prisma.workshopEmployee.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
      }),
      prisma.weeklyPayrollLedger.findMany({
        orderBy: [{ weekStart: 'desc' }, { workerName: 'asc' }],
        take: 60,
        include: {
          entries: {
            orderBy: [{ periodDate: 'asc' }, { createdAt: 'asc' }],
            include: { cashier: { select: { name: true } } },
          },
        },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        orderBy: { name: 'asc' },
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          sku: true,
          category: { select: { name: true } },
        },
      }),
    ]);

    return NextResponse.json({
      todayKey,
      currentWeek,
      employees,
      ledgers,
      products,
    });
  } catch (error) {
    console.error('Cashier Performance GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Cashier logs work for TODAY only — past days auto-close on day change, future days are blocked!
export async function POST(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      workerName,
      periodDate,
      workTitle,
      vehicleNote = '',
      attendanceStatus = 'hadir',
      summary = '',
      productId = null,
      partQty = 1,
      attendanceOnly = false,
    } = body;

    const cleanName = workerName?.trim();
    let cleanTitle = workTitle?.trim() || '';

    let selectedProduct: { id: string; name: string; price: number; sku: string | null } | null = null;
    if (productId) {
      selectedProduct = await prisma.product.findUnique({
        where: { id: String(productId) },
        select: { id: true, name: true, price: true, sku: true },
      });
      if (!selectedProduct) {
        return NextResponse.json({ error: 'Barang / spare part tidak ditemukan di katalog.' }, { status: 404 });
      }
      if (!cleanTitle) {
        cleanTitle = `Pasang ${selectedProduct.name}`;
      }
    }

    if (attendanceOnly && !cleanTitle) {
      cleanTitle =
        attendanceStatus === 'izin'
          ? 'Izin / Tidak Masuk Kerja'
          : attendanceStatus === 'terlambat'
          ? 'Hadir (Terlambat)'
          : 'Hadir';
    }

    if (!cleanName || !cleanTitle) {
      return NextResponse.json(
        { error: 'Nama karyawan dan pekerjaan atau barang terpasang wajib diisi' },
        { status: 400 }
      );
    }

    const qtyNum = selectedProduct ? Math.max(1, parseInt(String(partQty), 10) || 1) : 0;
    const partsTotalVal = selectedProduct ? selectedProduct.price * qtyNum : 0;
    const entriesJsonVal = selectedProduct
      ? JSON.stringify({
          productId: selectedProduct.id,
          partName: selectedProduct.name,
          sku: selectedProduct.sku || null,
          unitPrice: selectedProduct.price,
          qty: qtyNum,
          partTotal: partsTotalVal,
        })
      : null;

    const todayKey = toWibDateKey(new Date());
    const requestedKey = periodDate
      ? /^\d{4}-\d{2}-\d{2}$/.test(String(periodDate))
        ? String(periodDate)
        : toWibDateKey(periodDate)
      : todayKey;

    if (requestedKey < todayKey) {
      return NextResponse.json(
        { error: 'Hari sudah berganti — pencatatan untuk tanggal yang sudah lewat otomatis tertutup.' },
        { status: 403 }
      );
    }

    if (requestedKey > todayKey) {
      return NextResponse.json(
        { error: 'Belum harinya — pekerjaan di tanggal mendatang belum dapat diisi.' },
        { status: 403 }
      );
    }

    const entryDate = parseWibDateKey(todayKey);
    const { weekKey, weekStart, weekEnd } = getWeekBounds(todayKey);

    await prisma.workshopEmployee.upsert({
      where: { name: cleanName },
      update: {},
      create: { name: cleanName, specialty: 'Mekanik Bengkel', isActive: true },
    });

    let ledger = await prisma.weeklyPayrollLedger.findUnique({
      where: { workerName_weekKey: { workerName: cleanName, weekKey } },
    });

    if (ledger && ledger.status === 'paid') {
      return NextResponse.json(
        { error: `Buku minggu ini untuk ${cleanName} sudah di-ACC & bayar gaji Admin (terkunci).` },
        { status: 403 }
      );
    }

    if (!ledger) {
      ledger = await prisma.weeklyPayrollLedger.create({
        data: {
          workerName: cleanName,
          weekKey,
          weekStart,
          weekEnd,
          status: 'open',
        },
      });
    }

    const dayLabel = entryDate.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
    });

    const report = await prisma.workerPerformanceReport.create({
      data: {
        ledgerId: ledger.id,
        workerName: cleanName,
        cashierId: session.userId,
        periodDate: entryDate,
        shiftLabel: dayLabel,
        attendanceStatus: ['hadir', 'terlambat', 'izin', 'alpha'].includes(attendanceStatus)
          ? attendanceStatus
          : 'hadir',
        workTitle: cleanTitle,
        vehicleNote: vehicleNote?.trim() || null,
        serviceSeverity: 'ringan', // Admin manages pricing/severity later
        itemsCount: qtyNum,
        partsTotal: partsTotalVal,
        entriesJson: entriesJsonVal,
        adminServiceFee: 0,
        feeStatus: attendanceOnly && attendanceStatus === 'izin' ? 'priced' : 'pending',
        tasksCompleted: attendanceOnly ? 0 : 1,
        dailyPayTotal: 0,
        summary: summary?.trim() || cleanTitle,
        adminReviewed: false,
      },
      include: {
        cashier: { select: { name: true } },
      },
    });

    const admins = await prisma.user.findMany({ where: { role: 'admin' } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((a) => ({
          recipientId: a.id,
          type: 'NEW_EMPLOYEE_JOB',
          title: `Pekerjaan Baru (${dayLabel}): ${cleanName}`,
          message: `${session.name} mencatat "${cleanTitle}" untuk ${cleanName}. Silakan lihat buku mingguan & tentukan biayanya.`,
          targetUrl: '/dashboard/admin/recap',
          priority: 'normal',
        })),
      });
    }

    await prisma.auditLog.create({
      data: {
        userId: session.userId,
        action: 'CASHIER_LOG_EMPLOYEE_JOB',
        entity: 'WorkerPerformanceReport',
        entityId: report.id,
        details: `${cleanName} (${todayKey}): ${cleanTitle}`,
      },
    });

    return NextResponse.json({ success: true, report, ledgerId: ledger.id });
  } catch (error) {
    console.error('Cashier Performance POST Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Cashier can delete an entry ONLY if it's still TODAY and the week hasn't been ACC'd
export async function DELETE(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID pekerjaan wajib diisi' }, { status: 400 });
    }

    const existing = await prisma.workerPerformanceReport.findUnique({
      where: { id },
      include: { ledger: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Pekerjaan tidak ditemukan' }, { status: 404 });
    }
    if (existing.ledger?.status === 'paid') {
      return NextResponse.json(
        { error: 'Buku minggu ini sudah di-ACC & terkunci. Tidak bisa dihapus!' },
        { status: 403 }
      );
    }

    const todayKey = toWibDateKey(new Date());
    const entryKey = toWibDateKey(existing.periodDate);
    if (entryKey !== todayKey) {
      return NextResponse.json(
        { error: 'Hari sudah berganti — catatan hari yang lewat otomatis tertutup.' },
        { status: 403 }
      );
    }

    await prisma.workerPerformanceReport.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cashier Performance DELETE Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// Cashier sets / updates TODAY's attendance once at the top of the day
export async function PATCH(req: Request) {
  try {
    const session = await verifySession();
    if (!session || !['cashier', 'admin'].includes(session.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { workerName, attendanceStatus } = body;
    const cleanName = workerName?.trim();
    const validStatus = ['hadir', 'terlambat', 'izin', 'alpha'].includes(attendanceStatus)
      ? attendanceStatus
      : null;

    if (!cleanName || !validStatus) {
      return NextResponse.json({ error: 'Nama karyawan dan status kehadiran wajib diisi' }, { status: 400 });
    }

    const todayKey = toWibDateKey(new Date());
    const { weekKey } = getWeekBounds(todayKey);

    const ledger = await prisma.weeklyPayrollLedger.findUnique({
      where: { workerName_weekKey: { workerName: cleanName, weekKey } },
      include: { entries: true },
    });

    if (ledger?.status === 'paid') {
      return NextResponse.json(
        { error: 'Buku minggu ini sudah di-ACC & terkunci. Tidak dapat mengubah kehadiran!' },
        { status: 403 }
      );
    }

    if (ledger) {
      const todayEntryIds = ledger.entries
        .filter((e) => toWibDateKey(e.periodDate) === todayKey)
        .map((e) => e.id);

      if (todayEntryIds.length > 0) {
        await prisma.workerPerformanceReport.updateMany({
          where: { id: { in: todayEntryIds } },
          data: { attendanceStatus: validStatus },
        });
      }
    }

    return NextResponse.json({ success: true, attendanceStatus: validStatus });
  } catch (error) {
    console.error('Cashier Performance PATCH Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
