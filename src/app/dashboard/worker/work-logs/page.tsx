import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Briefcase, Plus } from 'lucide-react';
import WorkerWorkLogsClient, { type WorkerWorkLogData } from '@/components/WorkerWorkLogsClient';

function formatIndoDate(dateVal: Date): string {
  try {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const utc = dateVal.getTime() + dateVal.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 3600000 * 7);
    const day = String(wib.getDate()).padStart(2, '0');
    const month = months[wib.getMonth()] || 'Bln';
    const year = wib.getFullYear();
    const hours = String(wib.getHours()).padStart(2, '0');
    const mins = String(wib.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${mins} WIB`;
  } catch {
    return dateVal.toISOString();
  }
}

export default async function WorkerWorkLogsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/worker/work-logs');
  }

  if (session.role !== 'worker' && session.role !== 'admin') {
    redirect('/account');
  }

  const rawLogs = await prisma.workLog.findMany({
    where: session.role === 'worker' ? { workerId: session.userId } : {},
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const logs: WorkerWorkLogData[] = rawLogs.map((l) => ({
    id: l.id,
    date: l.date.toISOString(),
    formattedDate: formatIndoDate(l.date),
    workType: l.workType,
    customerName: l.customerName,
    vehicleName: l.vehicleName,
    description: l.description,
    partsUsed: l.partsUsed,
    duration: l.duration,
    notes: l.notes,
    source: l.source,
    status: l.status,
    rejectReason: l.rejectReason,
    createdAt: l.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* ── Breadcrumb & Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/worker"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Mekanik
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <Briefcase className="w-7 h-7 text-primary" />
            Riwayat Kerja Saya
          </h1>
          <p className="text-sm text-muted mt-1">
            Riwayat pengerjaan servis, daftar suku cadang yang digunakan, dan status persetujuan komisi kasir.
          </p>
        </div>

        <Link
          href="/dashboard/worker/input"
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-xs shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Catat Servis Baru</span>
        </Link>
      </div>

      {/* ── Client View ── */}
      <WorkerWorkLogsClient initialLogs={logs} />
    </div>
  );
}