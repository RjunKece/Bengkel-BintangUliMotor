import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Calendar } from 'lucide-react';

export default async function CustomerBookingsPage() {
  const session = await verifySession();
  if (!session || session.role !== 'buyer') return null;

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.userId },
    orderBy: { date: 'desc' },
  });

  const statusColors: Record<string, string> = {
    requested: 'bg-orange-900/50 text-orange-400',
    confirmed: 'bg-blue-900/50 text-blue-400',
    in_progress: 'bg-cyan-900/50 text-cyan-400',
    completed: 'bg-emerald-900/50 text-emerald-400',
    cancelled: 'bg-red-900/50 text-red-400',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard/customer" className="text-slate-400 hover:text-white transition-colors"><ArrowLeft size={20} /></Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Booking Saya</h1>
          <p className="text-sm text-slate-400">Riwayat booking service</p>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-12 text-center">
          <Calendar className="mx-auto text-slate-600 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-slate-400 mb-2">Belum Ada Booking</h3>
          <p className="text-sm text-slate-500 mb-6">Jadwalkan perawatan motormu!</p>
          <Link href="/booking" className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg transition-colors inline-flex items-center gap-2">
            <Calendar size={16} /> Booking Service
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => (
            <div key={b.id} className="bg-slate-900 rounded-xl border border-slate-800 p-5 hover:border-slate-700 transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <span className="text-xs text-slate-500">Booking #{b.id.slice(-6).toUpperCase()}</span>
                  <p className="text-white font-medium">{b.serviceType}</p>
                </div>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[b.status] || 'bg-slate-800 text-slate-400'}`}>
                  {b.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div><span className="text-slate-500">Tanggal</span><p className="text-slate-300">{new Date(b.date).toLocaleDateString('id-ID')}</p></div>
                <div><span className="text-slate-500">Jam</span><p className="text-slate-300">{b.time}</p></div>
                <div><span className="text-slate-500">Kendaraan</span><p className="text-slate-300">{b.vehicle}</p></div>
                {b.complaint && <div className="col-span-2 sm:col-span-1"><span className="text-slate-500">Keluhan</span><p className="text-slate-300 truncate">{b.complaint}</p></div>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
