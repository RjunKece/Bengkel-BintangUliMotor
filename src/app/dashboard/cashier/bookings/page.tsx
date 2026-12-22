import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Calendar } from 'lucide-react';
import AdminBookingsClient, { type AdminBookingData, type WorkerOption } from '@/components/AdminBookingsClient';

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

export default async function CashierBookingsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/cashier/bookings');
  }
  if (!['cashier', 'admin'].includes(session.role)) {
    redirect(session.role === 'worker' ? '/dashboard/worker' : '/account');
  }

  const [rawBookings, rawWorkers] = await Promise.all([
    prisma.booking.findMany({
      orderBy: { date: 'desc' },
      include: { worker: { select: { id: true, name: true } } },
    }),
    prisma.user.findMany({
      where: { role: 'worker' },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const bookings: AdminBookingData[] = rawBookings.map((b) => ({
    id: b.id,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    vehicle: b.vehicle,
    formattedDate: formatIndoDate(b.date),
    time: b.time,
    serviceType: b.serviceType,
    complaint: b.complaint,
    status: b.status,
    workerId: b.workerId,
    workerName: b.worker?.name || null,
  }));

  const workers: WorkerOption[] = rawWorkers;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/cashier"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Kasir
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <Calendar className="w-7 h-7 text-primary" />
          Antrean Servis & Pilih Montir
        </h1>
        <p className="text-sm text-muted mt-1">
          Konfirmasi jadwal booking pelanggan yang datang ke bengkel dan tugaskan montir yang tersedia.
        </p>
      </div>

      <AdminBookingsClient
        initialBookings={bookings}
        workers={workers}
        apiEndpoint="/api/cashier/bookings"
      />
    </div>
  );
}
