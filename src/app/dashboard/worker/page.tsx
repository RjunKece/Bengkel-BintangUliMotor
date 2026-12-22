import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Briefcase, Clock, CheckCircle, AlertTriangle } from 'lucide-react';
import WorkerPitControl from '@/components/WorkerPitControl';

export default async function WorkerDashboard() {
  const session = await verifySession();

  if (!session || session.role !== 'worker') {
    return null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Active bookings assigned or pending
  const activeBookings = await prisma.booking.findMany({
    where: {
      date: { gte: today },
      status: { in: ['confirmed', 'in_progress'] }
    },
    orderBy: { time: 'asc' },
    take: 5
  });

  // Recent work logs (completed today)
  const completedToday = await prisma.workLog.count({
    where: {
      workerId: session.userId,
      date: { gte: today }
    }
  });

  // Pending reports
  const pendingReports = await prisma.report.count({
    where: {
      workerId: session.userId,
      status: { in: ['new', 'reviewing', 'in_progress'] }
    }
  });

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Beranda Mekanik</h1>
        <p className="text-muted">Selamat bekerja, {session.name}!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted text-sm font-medium">Servis Hari Ini</h3>
            <Clock className="text-primary" size={20} />
          </div>
          <p className="text-3xl font-bold text-foreground">{activeBookings.length}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted text-sm font-medium">Selesai Hari Ini</h3>
            <CheckCircle className="text-green-600" size={20} />
          </div>
          <p className="text-3xl font-bold text-foreground">{completedToday}</p>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-muted text-sm font-medium">Kendala Belum Selesai</h3>
            <AlertTriangle className="text-orange-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-foreground">{pendingReports}</p>
        </div>

        <Link href="/dashboard/worker/input" className="stat-card bg-primary hover:bg-primary-hover transition-colors flex flex-col items-center justify-center text-center group cursor-pointer !border-primary/30">
          <Briefcase className="text-white mb-2 group-hover:scale-110 transition-transform" size={24} />
          <span className="text-white font-medium">Catat Servis</span>
        </Link>
      </div>

      {/* Kontrol Pit Lift & Stopwatch Servis */}
      <WorkerPitControl />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Active Bookings List */}
        <div className="lg:col-span-2 classic-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="font-semibold text-foreground">Jadwal Service Mendatang</h3>
          </div>
          <div>
            {activeBookings.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <p>Tidak ada jadwal service untuk saat ini.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {activeBookings.map(booking => (
                  <li key={booking.id} className="p-5 hover:bg-surface-hover transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-semibold px-2 py-1 bg-surface-hover text-muted rounded border border-border">
                            {booking.time}
                          </span>
                          <h4 className="text-foreground font-medium">{booking.serviceType}</h4>
                        </div>
                        <p className="text-sm text-muted">
                          {booking.customerName} • {booking.vehicle}
                        </p>
                        {booking.complaint && (
                          <p className="text-xs text-muted mt-2 p-2 bg-surface-hover rounded-md border border-border">
                            Keluhan: {booking.complaint}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-2">
                         <Link href={`/dashboard/worker/bookings/${booking.id}`} className="btn-secondary text-sm py-2 px-4 whitespace-nowrap">
                           Lihat Detail
                         </Link>
                         <Link href={`/dashboard/worker/input?bookingId=${booking.id}`} className="btn-primary text-sm py-2 px-4 whitespace-nowrap">
                           Kerjakan
                         </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Quick Actions / Info */}
        <div className="space-y-4">
          <div className="classic-card p-5">
             <h3 className="font-semibold text-foreground mb-4">Aksi Cepat</h3>
             <div className="space-y-2">
                <Link href="/sparepart" className="block w-full text-center px-4 py-2 bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 text-foreground rounded-lg text-sm font-medium transition-all">
                  Cek Harga & Stok Onderdil
                </Link>
                <Link href="/dashboard/worker/reports/new" className="block w-full text-center px-4 py-2 bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 text-foreground rounded-lg text-sm font-medium transition-all">
                  Kirim Laporan Kendala
                </Link>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
