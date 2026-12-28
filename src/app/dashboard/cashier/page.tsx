import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingCart,
  Receipt,
  Calendar,
  FileCheck,
  Clock,
  ArrowRight,
  Wallet,
  Wrench,
} from 'lucide-react';
import { formatRupiah } from '@/data/motorcycles';
import CashierShiftCloseCard from '@/components/CashierShiftCloseCard';

export default async function CashierDashboardPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/cashier');
  }
  if (!['cashier', 'admin'].includes(session.role)) {
    redirect(session.role === 'worker' ? '/dashboard/worker' : '/account');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    pendingOrdersCount,
    pendingBookingsCount,
    pendingValidationCount,
    todayOrders,
    completedBookingsToday,
    validatedWorkLogsToday,
    recentOrders,
    recentBookings,
  ] = await Promise.all([
    prisma.order.count({ where: { status: { in: ['pending', 'confirmed', 'processing', 'ready'] } } }),
    prisma.booking.count({ where: { status: { in: ['requested', 'confirmed'] } } }),
    prisma.workLog.count({ where: { status: 'submitted' } }),
    prisma.order.findMany({
      where: { createdAt: { gte: today }, status: { not: 'cancelled' } },
      select: { total: true, status: true },
    }),
    prisma.booking.count({ where: { updatedAt: { gte: today }, status: 'completed' } }),
    prisma.workLog.count({ where: { updatedAt: { gte: today }, status: 'validated' } }),
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 4,
      include: { customer: { select: { name: true } } },
    }),
    prisma.booking.findMany({
      orderBy: { date: 'desc' },
      take: 4,
      include: { worker: { select: { name: true } } },
    }),
  ]);

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);
  const completedOrdersToday = todayOrders.filter((o) => o.status === 'completed').length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-primary block mb-1">
            Meja Depan Bengkel Bintang Uli Motor
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">
            Halo, {session.name} 👋
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Catat barang & servis motor, atur persentase jasa pasang, cetak nota PDF/QR pelanggan, cek stok rak, dan upload kinerja karyawan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start sm:self-auto">
          <Link
            href="/sparepart"
            className="btn-secondary py-3 px-4 text-xs font-bold inline-flex items-center gap-2"
          >
            <Wrench className="w-4 h-4 text-primary" />
            <span>Daftar Produk</span>
          </Link>
          <Link
            href="/dashboard/cashier/performance"
            className="btn-secondary py-3 px-4 text-xs font-bold inline-flex items-center gap-2"
          >
            <FileCheck className="w-4 h-4 text-primary" />
            <span>Catatan Kerja</span>
          </Link>
          <Link
            href="/dashboard/cashier/stock"
            className="btn-secondary py-3 px-4 text-xs font-bold inline-flex items-center gap-2"
          >
            <Clock className="w-4 h-4 text-primary" />
            <span>Stok & Penjualan</span>
          </Link>
          <Link
            href="/dashboard/cashier/pos"
            className="btn-primary py-3 px-5 text-sm font-bold inline-flex items-center gap-2 shadow-md"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Kasir & Nota</span>
          </Link>
        </div>
      </div>

      {/* 4 Kartu Tugas Hari Ini */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/dashboard/cashier/requests?tab=orders"
          className="classic-card p-5 rounded-2xl border-2 border-amber-500/30 bg-amber-500/5 hover:border-amber-500 transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Pesanan Produk Masuk
            </span>
            <span className="text-3xl font-black text-amber-700 font-display mt-1 block">
              {pendingOrdersCount}
            </span>
            <span className="text-xs text-primary font-semibold inline-flex items-center gap-1 mt-1">
              Proses sekarang <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <Receipt className="w-9 h-9 text-amber-600/80" />
        </Link>

        <Link
          href="/dashboard/cashier/requests?tab=services"
          className="classic-card p-5 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 hover:border-blue-500 transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Jadwal Layanan Baru
            </span>
            <span className="text-3xl font-black text-blue-700 font-display mt-1 block">
              {pendingBookingsCount}
            </span>
            <span className="text-xs text-primary font-semibold inline-flex items-center gap-1 mt-1">
              Tugaskan montir <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <Calendar className="w-9 h-9 text-blue-600/80" />
        </Link>

        <Link
          href="/dashboard/cashier/pos"
          className="classic-card p-5 rounded-2xl border-2 border-primary/30 bg-primary/5 hover:border-primary transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Pencatatan Manual
            </span>
            <span className="text-lg font-black text-primary font-display mt-1 block">
              Nota + QR / PDF
            </span>
            <span className="text-xs text-primary font-semibold inline-flex items-center gap-1 mt-1">
              Catat barang & jasa <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <FileCheck className="w-9 h-9 text-primary/80" />
        </Link>

        <div className="classic-card p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Pemasukan Hari Ini
            </span>
            <span className="text-xl font-black text-emerald-700 font-display mt-1 block">
              {formatRupiah(todayRevenue)}
            </span>
            <span className="text-xs text-muted mt-1 block">
              {completedOrdersToday} nota lunas
            </span>
          </div>
          <Wallet className="w-9 h-9 text-emerald-600/80" />
        </div>
      </div>

      {/* Tutup Shift Kasir 17:00 */}
      <CashierShiftCloseCard
        todayRevenue={todayRevenue}
        completedOrdersCount={completedOrdersToday}
        completedBookingsCount={completedBookingsToday}
        validatedWorkLogsCount={validatedWorkLogsToday}
      />

      {/* Ringkasan Aktivitas Cepat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="classic-card rounded-2xl border-2 border-border overflow-hidden">
          <div className="p-4 md:p-5 border-b border-border flex items-center justify-between bg-surface-hover/50">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <Receipt className="w-4 h-4 text-primary" />
              Pesanan Produk Terbaru
            </h3>
            <Link href="/dashboard/cashier/requests?tab=orders" className="text-xs font-bold text-primary hover:underline">
              Kelola Semua →
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">Belum ada pesanan hari ini.</div>
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((o) => (
                <div key={o.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {o.customer?.name || o.customerName || 'Walk-in'}
                    </p>
                    <p className="text-xs text-muted font-mono">
                      #{o.id.slice(-6).toUpperCase()} • {o.status.toUpperCase()}
                    </p>
                  </div>
                  <span className="text-sm font-black text-primary font-display">
                    {formatRupiah(o.total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="classic-card rounded-2xl border-2 border-border overflow-hidden">
          <div className="p-4 md:p-5 border-b border-border flex items-center justify-between bg-surface-hover/50">
            <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
              <Wrench className="w-4 h-4 text-primary" />
              Jadwal Layanan Terbaru
            </h3>
            <Link href="/dashboard/cashier/requests?tab=services" className="text-xs font-bold text-primary hover:underline">
              Atur Layanan →
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">Belum ada antrean servis.</div>
          ) : (
            <div className="divide-y divide-border">
              {recentBookings.map((b) => (
                <div key={b.id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {b.vehicle} — {b.customerName}
                    </p>
                    <p className="text-xs text-muted">
                      {b.serviceType} • Montir: {b.worker?.name || 'Belum ditugaskan'}
                    </p>
                  </div>
                  <span className="badge badge-blue text-[10px] px-2.5 py-0.5 uppercase">
                    {b.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
