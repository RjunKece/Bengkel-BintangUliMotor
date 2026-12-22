import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { Package, Calendar, Receipt, ChevronRight } from 'lucide-react';

export default async function CustomerDashboard() {
  const session = await verifySession();
  
  if (!session || session.role !== 'buyer') {
    return null; // Middleware handles redirect
  }

  // Fetch recent active orders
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

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Halo, {session.name}</h1>
        <p className="text-slate-400">Selamat datang di Bintang Uji Motor Dashboard.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <Link href="/sparepart" className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-blue-500 hover:shadow-[0_0_15px_rgba(59,130,246,0.15)] transition-all flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-lg bg-blue-900/50 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
            <Package size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Cari Sparepart</h3>
            <p className="text-sm text-slate-400">Temukan suku cadang untuk motormu</p>
          </div>
        </Link>
        <Link href="/booking" className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-cyan-500 hover:shadow-[0_0_15px_rgba(6,182,212,0.15)] transition-all flex items-center gap-4 group">
          <div className="w-12 h-12 rounded-lg bg-cyan-900/50 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <Calendar size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Booking Service</h3>
            <p className="text-sm text-slate-400">Jadwalkan perawatan motormu</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Orders */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Receipt size={18} className="text-blue-400" />
              Pesanan Terakhir
            </h3>
            <Link href="/dashboard/customer/orders" className="text-sm text-blue-400 hover:text-blue-300 flex items-center">
              Lihat Semua <ChevronRight size={16} />
            </Link>
          </div>
          <div className="p-0">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <p>Belum ada pesanan.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {recentOrders.map(order => (
                  <li key={order.id} className="p-4 hover:bg-slate-800/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs text-slate-400">Order #{order.id.slice(-6).toUpperCase()}</span>
                        <h4 className="text-slate-200 font-medium">{order.items.length} Barang</h4>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.status === 'completed' ? 'bg-emerald-900/50 text-emerald-400' :
                        order.status === 'pending' ? 'bg-orange-900/50 text-orange-400' :
                        'bg-blue-900/50 text-blue-400'
                      }`}>
                        {order.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-1">{order.items.map(i => i.product.name).join(', ')}</p>
                    <p className="text-sm font-semibold text-blue-400">Rp {order.total.toLocaleString('id-ID')}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Active Bookings */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
          <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h3 className="font-semibold text-white flex items-center gap-2">
              <Calendar size={18} className="text-cyan-400" />
              Booking Terakhir
            </h3>
            <Link href="/dashboard/customer/bookings" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center">
              Lihat Semua <ChevronRight size={16} />
            </Link>
          </div>
          <div className="p-0">
            {recentBookings.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <p>Belum ada booking service.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {recentBookings.map(booking => (
                  <li key={booking.id} className="p-4 hover:bg-slate-800/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className="text-xs text-slate-400">{new Date(booking.date).toLocaleDateString('id-ID')} • {booking.time}</span>
                        <h4 className="text-slate-200 font-medium">{booking.serviceType}</h4>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        booking.status === 'completed' ? 'bg-emerald-900/50 text-emerald-400' :
                        booking.status === 'in_progress' ? 'bg-blue-900/50 text-blue-400' :
                        'bg-orange-900/50 text-orange-400'
                      }`}>
                        {booking.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-sm text-slate-400">{booking.vehicle}</p>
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
