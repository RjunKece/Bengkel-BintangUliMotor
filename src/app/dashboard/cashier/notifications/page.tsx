import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Bell } from 'lucide-react';
import NotificationsClient, { type NotificationItem } from '@/components/NotificationsClient';

export default async function CashierNotificationsPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/cashier/notifications');
  }
  if (!['cashier', 'admin'].includes(session.role)) {
    redirect(session.role === 'worker' ? '/dashboard/worker' : '/account');
  }

  const rawNotifications = await prisma.notification.findMany({
    where: { recipientId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  const notifications: NotificationItem[] = rawNotifications.map((n) => ({
    id: n.id,
    type: n.type,
    title: n.title,
    message: n.message,
    readAt: n.readAt ? n.readAt.toISOString() : null,
    targetUrl: n.targetUrl,
    priority: n.priority,
    createdAt: n.createdAt.toISOString(),
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/cashier"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Kasir
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <Bell className="w-7 h-7 text-primary" />
            Notifikasi Kasir
          </h1>
          <p className="text-sm text-muted mt-1">
            Pantau pesanan baru pelanggan, booking servis masuk, laporan montir siap tagih, dan pengingat rak kosong.
          </p>
        </div>
      </div>

      <NotificationsClient initialNotifications={notifications} />
    </div>
  );
}
