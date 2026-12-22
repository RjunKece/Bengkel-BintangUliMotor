import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import {
  Package,
  Calendar,
  Receipt,
  ChevronRight,
  Bell,
  User,
  Wrench,
  Bike,
  Activity,
  ShieldCheck,
  Clock,
  ArrowRight,
  MessageCircle,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

import { redirect } from 'next/navigation';

export default async function AccountPage() {
  const session = await verifySession();

  if (!session) {
    redirect('/login?redirect=/account');
  }
  if (session.role === 'admin') redirect('/dashboard/admin');
  if (session.role === 'cashier') redirect('/dashboard/cashier');

  // Fetch recent orders
  const recentOrders = await prisma.order.findMany({
    where: { customerId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 3,
    include: { items: { include: { product: true } } }
  });

  // Fetch recent bookings
  const recentBookings = await prisma.booking.findMany({
    where: { customerId: session.userId },
    orderBy: { date: 'desc' },
    take: 3
  });

  // Count unread notifications
  const unreadCount = await prisma.notification.count({
    where: { recipientId: session.userId, readAt: null }
  });

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Halo, {session.name} 👋
        </h1>
        <p className="text-muted">Selamat datang di akun Anda di Bintang Uli Motor.</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <Link href="/sparepart" className="classic-card p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Package className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Beli Onderdil</h3>
            <p className="text-xs text-muted">Cari & pesan suku cadang</p>
          </div>
        </Link>

        <Link href="/booking" className="classic-card p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Wrench className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Booking Servis</h3>
            <p className="text-xs text-muted">Jadwalkan servis motor</p>
          </div>
        </Link>

        <Link href="/account/orders" className="classic-card p-5 flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Receipt className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Pesanan Saya</h3>
            <p className="text-xs text-muted">Riwayat pesanan</p>
          </div>
        </Link>

        <Link href="/account/notifications" className="classic-card p-5 flex items-center gap-4 group relative">
          <div className="w-12 h-12 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
            <Bell className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground">Notifikasi</h3>
            <p className="text-xs text-muted">Pesan & pembaruan</p>
          </div>
          {unreadCount > 0 && (
            <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
      </div>

      {/* Masukan & Timbal Balik Pelanggan Banner */}
      <div className="classic-card p-5 mb-8 border-2 border-primary/25 bg-primary-light/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-foreground text-base">Punya Masukan atau Saran untuk Bengkel?</h3>
            <p className="text-xs text-muted">
              Beri penilaian layanan montir, kasir, atau usul stok sparepart langsung ke Pemilik Bengkel.
            </p>
          </div>
        </div>
        <Link
          href="/account/feedback"
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
        >
          <span>Kirim Masukan & Nilai</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="classic-card overflow-hidden">
          <div className="p-5 border-b border-border flex justify-between items-center">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              Pesanan Terakhir
            </h3>
            <Link href="/account/orders" className="text-sm text-primary hover:text-primary-hover flex items-center font-medium">
              Lihat Semua <ChevronRight size={16} />
            </Link>
          </div>
          <div>
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <p>Belum ada pesanan.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentOrders.map(order => (
                  <li key={order.id} className="p-4 hover:bg-surface-hover transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs text-muted">Order #{order.id.slice(-6).toUpperCase()}</span>
                        <h4 className="text-foreground font-medium">{order.items.length} Barang</h4>
                      </div>
                      <span className={`badge ${
                        order.status === 'completed' ? 'badge-green' :
                        order.status === 'pending' ? 'badge-orange' :
                        order.status === 'cancelled' ? 'badge-red' :
                        'badge-blue'
                      }`}>
                        {order.status === 'pending' ? 'Menunggu' :
                         order.status === 'confirmed' ? 'Dikonfirmasi' :
                         order.status === 'processing' ? 'Diproses' :
                         order.status === 'ready' ? 'Siap Diambil' :
                         order.status === 'completed' ? 'Selesai' :
                         order.status === 'cancelled' ? 'Dibatalkan' :
                         order.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-muted mb-1">{order.items.map(i => i.product.name).join(', ')}</p>
                    <p className="text-sm font-semibold text-primary">Rp {order.total.toLocaleString('id-ID')}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="classic-card overflow-hidden">
          <div className="p-5 border-b border-border flex justify-between items-center">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              Booking Terakhir
            </h3>
            <Link href="/account/bookings" className="text-sm text-primary hover:text-primary-hover flex items-center font-medium">
              Lihat Semua <ChevronRight size={16} />
            </Link>
          </div>
          <div>
            {recentBookings.length === 0 ? (
              <div className="p-8 text-center text-muted">
                <p>Belum ada booking.</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentBookings.map(booking => (
                  <li key={booking.id} className="p-4 hover:bg-surface-hover transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="text-foreground font-medium">{booking.serviceType}</h4>
                        <p className="text-xs text-muted">{booking.vehicle}</p>
                      </div>
                      <span className={`badge ${
                        booking.status === 'completed' ? 'badge-green' :
                        booking.status === 'cancelled' ? 'badge-red' :
                        booking.status === 'in_progress' ? 'badge-blue' :
                        booking.status === 'confirmed' ? 'badge-gold' :
                        'badge-orange'
                      }`}>
                        {booking.status === 'requested' ? 'Menunggu' :
                         booking.status === 'confirmed' ? 'Dikonfirmasi' :
                         booking.status === 'in_progress' ? 'Dikerjakan' :
                         booking.status === 'completed' ? 'Selesai' :
                         booking.status === 'cancelled' ? 'Dibatalkan' :
                         booking.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted">
                      {new Date(booking.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} • {booking.time}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
