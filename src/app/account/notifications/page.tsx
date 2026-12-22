import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Bell } from 'lucide-react';
import NotificationsClient from '@/components/NotificationsClient';

export default async function AccountNotificationsPage() {
  const session = await verifySession();
  if (!session || session.role !== 'buyer') return null;

  const notifications = await prisma.notification.findMany({
    where: { recipientId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
      <div className="mb-8">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary mb-4 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Menu Akun
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
              <Bell className="w-7 h-7 text-primary" />
              Pusat Notifikasi
            </h1>
            <p className="text-sm text-muted mt-1">
              Informasi pembaruan pesanan onderdil, jadwal servis motor, dan pengingat perawatan berkala.
            </p>
          </div>
        </div>
      </div>

      <NotificationsClient initialNotifications={notifications} />
    </div>
  );
}
