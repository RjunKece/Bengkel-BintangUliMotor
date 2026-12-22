import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Calendar } from 'lucide-react';

export default async function AccountBookingsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?redirect=/account/bookings');
  }
  if (session.role === 'admin') redirect('/dashboard/admin');
  if (session.role === 'worker') redirect('/dashboard/worker');

  const bookings = await prisma.booking.findMany({
    where: { customerId: session.userId },
    orderBy: { date: 'desc' },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
      <div className="mb-8">
        <Link href="/account" className="inline-flex items-center gap-1 text-sm text-muted hover:text-primary mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Kembali
        </Link>
        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Calendar className="w-6 h-6 text-primary" />
          Jadwal Servis Saya
        </h1>
      </div>

      {bookings.length === 0 ? (
        <div className="classic-card p-12 text-center">
          <Calendar className="w-12 h-12 text-muted/30 mx-auto mb-4" />
          <p className="text-muted">Belum ada jadwal servis.</p>
          <Link href="/booking" className="btn-primary inline-flex items-center gap-2 mt-4">
            Booking Servis
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(booking => (
            <div key={booking.id} className="classic-card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-foreground">{booking.serviceType}</h3>
                  <p className="text-sm text-muted">{booking.vehicle}</p>
                </div>
                <span className={`badge ${
                  booking.status === 'completed' ? 'badge-green' :
                  booking.status === 'cancelled' ? 'badge-red' :
                  booking.status === 'in_progress' ? 'badge-blue' :
                  booking.status === 'confirmed' ? 'badge-gold' :
                  'badge-orange'
                }`}>
                  {booking.status === 'requested' ? 'Menunggu Konfirmasi' :
                   booking.status === 'confirmed' ? 'Dikonfirmasi' :
                   booking.status === 'in_progress' ? 'Sedang Dikerjakan' :
                   booking.status === 'completed' ? 'Selesai' :
                   booking.status === 'cancelled' ? 'Dibatalkan' :
                   booking.status}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-muted">Tanggal:</span>
                  <span className="ml-2 text-foreground font-medium">
                    {new Date(booking.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
                <div>
                  <span className="text-muted">Waktu:</span>
                  <span className="ml-2 text-foreground font-medium">{booking.time}</span>
                </div>
              </div>

              {booking.complaint && (
                <div className="mt-3 p-3 bg-surface-hover rounded-lg">
                  <p className="text-xs text-muted font-medium mb-1">Keluhan:</p>
                  <p className="text-sm text-foreground">{booking.complaint}</p>
                </div>
              )}

              {booking.notes && (
                <div className="mt-2 text-sm text-muted">
                  <span className="font-medium">Catatan:</span> {booking.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
