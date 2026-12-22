import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar, Wrench, Plus } from 'lucide-react';
import WorkerBookingsClient, { type WorkerBookingData } from '@/components/WorkerBookingsClient';

function formatIndoDate(dateVal: Date): string {
  try {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const utc = dateVal.getTime() + dateVal.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 3600000 * 7);
    const day = String(wib.getDate()).padStart(2, '0');
    const month = months[wib.getMonth()] || 'Bln';
    const year = wib.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return dateVal.toISOString();
  }
}

export default async function WorkerBookingsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/worker/bookings');
  }

  if (session.role !== 'worker' && session.role !== 'admin') {
    redirect('/account');
  }

  const rawBookings = await prisma.booking.findMany({
    where: {
      OR: [
        { workerId: session.userId },
        { status: { in: ['requested', 'confirmed', 'in_progress', 'completed'] } },
      ],
    },
    orderBy: { date: 'desc' },
    take: 100,
  });

  const bookings: WorkerBookingData[] = rawBookings.map((b) => ({
    id: b.id,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    vehicle: b.vehicle,
    date: b.date.toISOString(),
    formattedDate: formatIndoDate(b.date),
    time: b.time,
    serviceType: b.serviceType,
    complaint: b.complaint,
    notes: b.notes,
    status: b.status,
    workerId: b.workerId,
    createdAt: b.createdAt.toISOString(),
  }));

  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890';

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
            <Calendar className="w-7 h-7 text-primary" />
            Daftar Tugas Servis
          </h1>
          <p className="text-sm text-muted mt-1">
            Pantau antrean motor pelanggan dan kelola jadwal pengerjaan servis di bengkel.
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

      {/* ── Interactive Client View ── */}
      <WorkerBookingsClient initialBookings={bookings} waPhone={waPhone} />
    </div>
  );
}