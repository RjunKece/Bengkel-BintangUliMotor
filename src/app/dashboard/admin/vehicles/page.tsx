import { prisma } from '@/lib/prisma';
import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Bike, Layers, Settings } from 'lucide-react';

export default async function AdminVehiclesPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/admin/vehicles');
  }
  if (session.role !== 'admin') {
    redirect(session.role === 'worker' ? '/dashboard/worker' : '/account');
  }

  const [brands, transmissions] = await Promise.all([
    prisma.brand.findMany({
      include: {
        motorcycles: {
          include: {
            transmission: true,
            spareparts: { select: { id: true } },
          },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { name: 'asc' },
    }),
    prisma.transmission.findMany({ orderBy: { name: 'asc' } }),
  ]);

  const totalMotorcycles = brands.reduce((sum, b) => sum + b.motorcycles.length, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/admin"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Pemilik
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <Bike className="w-7 h-7 text-primary" />
          Daftar Motor & Kecocokan Barang
        </h1>
        <p className="text-sm text-muted mt-1">
          Daftar merek, jenis transmisi, dan model motor yang terdaftar untuk kecocokan sparepart bengkel.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="classic-card p-4 rounded-2xl border-2 border-primary/30 bg-primary/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Merek Terdaftar</span>
            <span className="text-2xl font-black text-primary font-display">{brands.length} Merek</span>
          </div>
          <Layers className="w-7 h-7 text-primary/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-blue-500/30 bg-blue-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Total Model Motor</span>
            <span className="text-2xl font-black text-blue-700 font-display">{totalMotorcycles} Tipe</span>
          </div>
          <Bike className="w-7 h-7 text-blue-600/80" />
        </div>

        <div className="classic-card p-4 rounded-2xl border-2 border-emerald-500/30 bg-emerald-500/5 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">Jenis Transmisi</span>
            <span className="text-2xl font-black text-emerald-700 font-display">{transmissions.length} Jenis</span>
          </div>
          <Settings className="w-7 h-7 text-emerald-600/80" />
        </div>
      </div>

      {/* Brand Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {brands.map((brand) => (
          <div key={brand.id} className="classic-card rounded-2xl border-2 border-border overflow-hidden shadow-sm">
            <div className="p-4 md:p-5 border-b border-border bg-surface-hover/50 flex items-center justify-between">
              <h3 className="font-display font-extrabold text-lg text-foreground">{brand.name}</h3>
              <span className="badge badge-gold text-xs px-2.5 py-0.5 font-bold">
                {brand.motorcycles.length} Tipe Motor
              </span>
            </div>
            <div className="divide-y divide-border">
              {brand.motorcycles.map((moto) => (
                <div
                  key={moto.id}
                  className="p-4 flex items-center justify-between hover:bg-surface-hover/70 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary-light border border-primary/20 flex items-center justify-center shrink-0">
                      <Bike className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{moto.name}</p>
                      <span className="text-[11px] text-muted font-medium">
                        Transmisi: {moto.transmission.name}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-surface-hover border border-border text-muted font-semibold">
                    {moto.spareparts.length} sparepart terhubung
                  </span>
                </div>
              ))}
              {brand.motorcycles.length === 0 && (
                <p className="p-6 text-sm text-muted text-center">Belum ada tipe motor terdaftar</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
