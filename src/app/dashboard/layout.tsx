import { verifySession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Home, Package, Settings, LogOut, ClipboardList, Briefcase, Calendar, Bell, Users, Car, Wrench, Receipt, FileText, Menu, X, ChevronDown } from 'lucide-react';
import DashboardNav from './DashboardNav';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await verifySession();

  if (!session) {
    redirect('/login');
  }

  if (!['admin', 'cashier'].includes(session.role)) {
    redirect('/account');
  }

  const { role, name } = session;

  const menuItems =
    role === 'admin'
      ? [
          { href: '/dashboard/admin', label: 'Beranda Pemilik', icon: 'Home' },
          { href: '/dashboard/admin/inventory', label: 'Stok & Restock', icon: 'Package' },
          { href: '/dashboard/admin/recap', label: 'Kinerja Karyawan', icon: 'Briefcase' },
          { href: '/dashboard/admin/feedback', label: 'Masukan Pelanggan', icon: 'MessageSquare' },
          { href: '/dashboard/admin/users', label: 'Kelola Akun', icon: 'Users' },
          { href: '/dashboard/admin/notifications', label: 'Notifikasi', icon: 'Bell' },
        ]
      : [
          { href: '/dashboard/cashier', label: 'Beranda Kasir', icon: 'Home' },
          { href: '/dashboard/cashier/pos', label: 'Catat & Nota', icon: 'ShoppingCart' },
          { href: '/dashboard/cashier/orders', label: 'Pesanan Barang', icon: 'Receipt' },
          { href: '/dashboard/cashier/bookings', label: 'Antrean Servis', icon: 'Calendar' },
          { href: '/dashboard/cashier/stock', label: 'Cek Stok', icon: 'Package' },
          { href: '/dashboard/cashier/performance', label: 'Kinerja Karyawan', icon: 'Briefcase' },
          { href: '/dashboard/cashier/notifications', label: 'Notifikasi', icon: 'Bell' },
        ];

  const initials = name
    .split(' ')
    .map((n: string) => n.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Unified Header */}
      <header className="sticky top-0 z-50 bg-surface border-b-2 border-border shadow-sm">
        {/* Top bar: Brand + User info */}
        <div className="flex items-center justify-between px-4 md:px-6 lg:px-8" style={{ height: 'var(--nav-height)' }}>
          {/* Left — Brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-primary-light border border-primary/30 flex items-center justify-center">
              <Wrench className="w-4 h-4 text-primary" />
            </div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-base text-foreground block leading-tight">Bintang Uli</span>
              <span className="text-[9px] font-semibold text-amber-600 uppercase tracking-widest">
                {role === 'admin' ? 'Admin Panel' : 'Kasir Panel'}
              </span>
            </div>
          </Link>

          {/* Right — Clickable Profile Link + Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href={role === 'admin' ? '/dashboard/admin/profile' : '/dashboard/cashier/profile'}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-surface-hover border border-transparent hover:border-border transition-all"
              title="Lihat & Edit Profil Saya"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold ring-2 ring-primary/20">
                {initials}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-foreground leading-tight">{name}</p>
                <p className="text-[11px] text-primary font-semibold">
                  {role === 'admin' ? 'Pemilik / Admin' : 'Kasir Meja Depan'} • Profil
                </p>
              </div>
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" className="flex items-center gap-1.5 text-sm text-muted hover:text-red-600 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer">
                <LogOut size={16} />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </form>
          </div>
        </div>

        {/* Integrated Navigation Bar */}
        <DashboardNav menuItems={menuItems} role={role} />
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="px-4 md:px-6 lg:px-8 py-6 md:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
