import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  Users,
  AlertTriangle,
  Package,
  Receipt,
  MessageCircle,
  ShieldAlert,
  ShoppingBag,
  ArrowRight,
  Truck,
  ClipboardCheck,
  Briefcase,
} from 'lucide-react';
import AdminClosingControl from '@/components/AdminClosingControl';
import { formatRupiah } from '@/data/motorcycles';

export default async function AdminDashboard() {
  const session = await verifySession();

  if (!session) {
    redirect('/login?returnUrl=/dashboard/admin');
  }
  if (session.role !== 'admin') {
    redirect(session.role === 'cashier' ? '/dashboard/cashier' : '/account');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    newOrdersCount,
    activeBookingsCount,
    outOfStockUninspected,
    orderedProductsCount,
    orderedPlansCount,
    pendingStockReportsCount,
    unreviewedPerfCount,
    newFeedbackCount,
    todayOrders,
    criticalProducts,
    openReports,
  ] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: today }, status: { not: 'cancelled' } } }),
    prisma.booking.count({ where: { date: { gte: today }, status: { in: ['requested', 'confirmed', 'in_progress'] } } }),
    prisma.product.count({
      where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' }, stock: { lte: 0 }, stockInspectionStatus: 'uninspected' },
    }),
    prisma.product.count({
      where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' }, stockInspectionStatus: 'ordered' },
    }),
    prisma.purchasePlan.count({ where: { status: 'ordered' } }),
    prisma.stockReport.count({ where: { status: 'pending' } }),
    prisma.workerPerformanceReport.count({ where: { adminReviewed: false } }),
    prisma.customerFeedback.count({ where: { status: 'new' } }),
    prisma.order.findMany({
      where: { createdAt: { gte: today }, status: { not: 'cancelled' } },
      select: { total: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' }, stock: { lte: 5 } },
      include: { category: true },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
      take: 4,
    }),
    prisma.report.findMany({
      where: { status: { in: ['new', 'reviewing', 'in_progress'] } },
      include: { worker: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 4,
    }),
  ]);

  const lowStockResult = await prisma.$queryRaw<[{ count: number }]>`
    SELECT COUNT(*) as count FROM Product WHERE stock > 0 AND stock <= minimumStock AND isActive = 1
  `;
  const lowStockCount = Number(lowStockResult[0]?.count ?? 0);
  const outOfStockTotal = await prisma.product.count({
    where: { isActive: true, sku: { not: 'JASA-SERVIS-POS' }, stock: { lte: 0 } },
  });

  const todayRevenue = todayOrders.reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Simpel & Fokus */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-primary block mb-1">
            Ringkasan Pemilik Bengkel
          </span>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display">
            Beranda Pemilik
          </h1>
          <p className="text-sm text-muted mt-0.5">
            Fokus pada 4 hal utama: cek laporan stok kasir, belanja restock Excel, pantau kinerja karyawan, & masukan pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/sparepart"
            className="btn-secondary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2"
          >
            <Package size={16} className="text-primary" />
            <span>Daftar Produk &amp; Harga</span>
          </Link>
          <Link
            href="/dashboard/admin/recap"
            className="btn-secondary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2"
          >
            <Briefcase size={16} className="text-primary" />
            <span>Catatan Kerja</span>
          </Link>
          <Link
            href="/dashboard/admin/inventory"
            className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-sm"
          >
            <ShoppingBag size={16} />
            <span>Stok &amp; Belanja Barang</span>
          </Link>
        </div>
      </div>

      {/* 4 Kartu Prioritas Pemilik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/dashboard/admin/inventory"
          className={`classic-card p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${
            outOfStockUninspected > 0 || pendingStockReportsCount > 0
              ? 'border-red-500/40 bg-red-500/5 hover:border-red-500'
              : 'border-border hover:border-primary/40'
          }`}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Perlu Cek Stok
            </span>
            <span className="text-3xl font-black text-red-700 font-display mt-1 block">
              {pendingStockReportsCount + outOfStockUninspected}
            </span>
            <span className="text-xs text-muted mt-1 block">
              {pendingStockReportsCount} laporan kasir • {outOfStockUninspected} kosong belum dicek
            </span>
          </div>
          <AlertTriangle className="w-9 h-9 text-red-600/80 shrink-0" />
        </Link>

        <Link
          href="/dashboard/admin/inventory?tab=batches"
          className="classic-card p-5 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 hover:border-blue-500 transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Sedang Dipesan
            </span>
            <span className="text-3xl font-black text-blue-700 font-display mt-1 block">
              {orderedProductsCount}
            </span>
            <span className="text-xs text-primary font-semibold mt-1 inline-flex items-center gap-1">
              {orderedPlansCount} paket PO aktif <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <Truck className="w-9 h-9 text-blue-600/80 shrink-0" />
        </Link>

        <Link
          href="/dashboard/admin/recap"
          className={`classic-card p-5 rounded-2xl border-2 transition-all flex items-center justify-between ${
            unreviewedPerfCount > 0
              ? 'border-amber-500/40 bg-amber-500/5 hover:border-amber-500'
              : 'border-border hover:border-primary/40'
          }`}
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Laporan Karyawan
            </span>
            <span className="text-3xl font-black text-amber-700 font-display mt-1 block">
              {unreviewedPerfCount}
            </span>
            <span className="text-xs text-muted mt-1 block">
              Di-upload kasir, belum dicek
            </span>
          </div>
          <ClipboardCheck className="w-9 h-9 text-amber-600/80 shrink-0" />
        </Link>

        <Link
          href="/dashboard/admin/feedback"
          className="classic-card p-5 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500 transition-all flex items-center justify-between"
        >
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
              Masukan Pelanggan
            </span>
            <span className="text-3xl font-black text-emerald-700 font-display mt-1 block">
              {newFeedbackCount}
            </span>
            <span className="text-xs text-primary font-semibold mt-1 inline-flex items-center gap-1">
              Baca & balas <ArrowRight className="w-3 h-3" />
            </span>
          </div>
          <MessageCircle className="w-9 h-9 text-emerald-600/80 shrink-0" />
        </Link>
      </div>

      {/* Rekap Sore Tutup Bengkel 1-Klik ke WhatsApp */}
      <AdminClosingControl
        todayRevenue={todayRevenue}
        ordersCount={newOrdersCount}
        bookingsCount={activeBookingsCount}
        lowStockCount={lowStockCount + outOfStockTotal}
        waPhone={process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890'}
      />

      {/* Menu Cepat Utama + Pantauan Sekunder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="classic-card p-5 rounded-2xl border-2 border-border space-y-4">
          <h3 className="font-display font-bold text-base text-foreground">
            Menu Utama Pemilik
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/dashboard/admin/inventory"
              className="p-4 rounded-xl bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 transition-all text-center flex flex-col items-center gap-2"
            >
              <Package className="text-primary" />
              <span className="text-sm font-bold text-foreground">Stok & Restock (.xlsx)</span>
              <span className="text-[11px] text-muted">Cek stok, keranjang pesan & terima barang</span>
            </Link>

            <Link
              href="/dashboard/admin/recap"
              className="p-4 rounded-xl bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 transition-all text-center flex flex-col items-center gap-2"
            >
              <Briefcase className="text-primary" />
              <span className="text-sm font-bold text-foreground">Kinerja Karyawan</span>
              <span className="text-[11px] text-muted">Laporan per orang dari kasir</span>
            </Link>

            <Link
              href="/dashboard/admin/feedback"
              className="p-4 rounded-xl bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 transition-all text-center flex flex-col items-center gap-2"
            >
              <MessageCircle className="text-emerald-600" />
              <span className="text-sm font-bold text-foreground">Masukan Pelanggan</span>
              <span className="text-[11px] text-muted">Rating & saran pembeli</span>
            </Link>

            <Link
              href="/dashboard/admin/users"
              className="p-4 rounded-xl bg-surface-hover hover:bg-primary-light border border-border hover:border-primary/30 transition-all text-center flex flex-col items-center gap-2"
            >
              <Users className="text-primary" />
              <span className="text-sm font-bold text-foreground">Kelola Akun Staf</span>
              <span className="text-[11px] text-muted">Atur kasir, mekanik & admin</span>
            </Link>
          </div>

          {/* Tautan Audit / Pantauan Opsional tanpa memenuhi Navbar */}
          <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>Butuh lihat transaksi meja kasir?</span>
            <div className="flex flex-wrap gap-3 font-semibold text-primary">
              <Link href="/dashboard/cashier" className="hover:underline inline-flex items-center gap-1">
                <Receipt className="w-3.5 h-3.5" /> Meja Kasir
              </Link>
              <Link href="/dashboard/admin/orders" className="hover:underline">
                Pantau Order ({newOrdersCount})
              </Link>
              <Link href="/dashboard/admin/bookings" className="hover:underline">
                Pantau Antrean ({activeBookingsCount})
              </Link>
            </div>
          </div>
        </div>

        {/* Stok Kritis & Kendala Bengkel */}
        <div className="space-y-5">
          <div className="classic-card p-5 rounded-2xl border-2 border-amber-500/25 bg-amber-500/5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base text-foreground flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Stok Habis & Menipis
              </h3>
              <Link href="/dashboard/admin/inventory" className="text-xs font-bold text-primary hover:underline">
                Masukkan ke Keranjang Restock →
              </Link>
            </div>
            {criticalProducts.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">Semua stok onderdil aman.</p>
            ) : (
              <div className="space-y-2">
                {criticalProducts.map((p) => {
                  const stLabel =
                    p.stockInspectionStatus === 'ordered'
                      ? 'Sedang Dipesan'
                      : p.stockInspectionStatus === 'left_empty'
                      ? 'Dibiarkan Kosong'
                      : p.stock <= 0
                      ? 'Kosong (Belum Diperiksa)'
                      : 'Menipis';
                  const stCls =
                    p.stockInspectionStatus === 'ordered'
                      ? 'badge-blue'
                      : p.stockInspectionStatus === 'left_empty'
                      ? 'bg-surface-hover text-muted border border-border'
                      : p.stock <= 0
                      ? 'badge-red'
                      : 'badge-orange';
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-surface border border-border flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-foreground truncate">{p.name}</p>
                        <p className="text-[11px] text-muted">
                          Stok: <strong>{p.stock} pcs</strong> • {formatRupiah(p.price)}
                        </p>
                      </div>
                      <span className={`badge text-[10px] px-2.5 py-0.5 shrink-0 ${stCls}`}>
                        {stLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {openReports.length > 0 && (
            <div className="classic-card p-5 rounded-2xl border-2 border-red-500/20 bg-red-500/5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600" />
                  Laporan Kendala dari Mekanik ({openReports.length})
                </h3>
                <Link href="/dashboard/admin/notifications" className="text-xs font-bold text-primary hover:underline">
                  Lihat Notifikasi →
                </Link>
              </div>
              <div className="space-y-2">
                {openReports.map((rep) => (
                  <div
                    key={rep.id}
                    className="p-3 rounded-xl bg-surface border border-border text-xs flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-foreground truncate">{rep.title}</p>
                      <p className="text-[11px] text-muted truncate">
                        {rep.worker?.name || 'Mekanik'} • {rep.category}
                      </p>
                    </div>
                    <span
                      className={`badge text-[10px] px-2 py-0.5 uppercase shrink-0 ${
                        rep.priority === 'urgent' ? 'badge-red' : 'badge-orange'
                      }`}
                    >
                      {rep.priority}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
