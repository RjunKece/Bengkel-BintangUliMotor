import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ClipboardList, Plus } from 'lucide-react';
import WorkerReportsClient, { type WorkerReportData } from '@/components/WorkerReportsClient';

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

export default async function WorkerReportsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/worker/reports');
  }

  if (session.role !== 'worker' && session.role !== 'admin') {
    redirect('/account');
  }

  const rawReports = await prisma.report.findMany({
    where: session.role === 'worker' ? { workerId: session.userId } : {},
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const reports: WorkerReportData[] = rawReports.map((r) => ({
    id: r.id,
    category: r.category,
    title: r.title,
    description: r.description,
    priority: r.priority,
    status: r.status,
    formattedDate: formatIndoDate(r.createdAt),
    createdAt: r.createdAt.toISOString(),
  }));

  const ownerWaPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890';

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
            <ClipboardList className="w-7 h-7 text-primary" />
            Laporan Kendala Bengkel
          </h1>
          <p className="text-sm text-muted mt-1">
            Laporkan alat rusak, stok sparepart habis di rak, atau kendala fasilitas langsung ke Pemilik Bengkel (Bapak).
          </p>
        </div>

        <Link
          href="/dashboard/worker/reports/new"
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-xs shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Kirim Laporan Kendala</span>
        </Link>
      </div>

      {/* ── Client View ── */}
      <WorkerReportsClient initialReports={reports} ownerWaPhone={ownerWaPhone} />
    </div>
  );
}