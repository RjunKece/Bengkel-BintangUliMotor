import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Bell, CheckCircle } from 'lucide-react';

async function markAllRead(userId: string) {
  'use server';
  const { prisma: db } = await import('@/lib/prisma');
  await db.notification.updateMany({
    where: { recipientId: userId, readAt: null },
    data: { readAt: new Date() }
  });
}

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const session = await verifySession();
  if (!session) return null;

  const role = session.role;
  const dashboardPath = role === 'buyer' ? '/dashboard/customer' : role === 'worker' ? '/dashboard/worker' : '/dashboard/admin';

  const notifications = await prisma.notification.findMany({
    where: { recipientId: session.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  const unreadCount = notifications.filter(n => !n.readAt).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href={dashboardPath} className="text-slate-400 hover:text-white transition-colors"><ArrowLeft size={20} /></Link>
          <div>
            <h1 className="text-2xl font-bold text-white">Notifikasi</h1>
            <p className="text-sm text-slate-400">{unreadCount} belum dibaca</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <form action={async () => { 'use server'; const { prisma: db } = await import('@/lib/prisma'); const s = await (await import('@/lib/auth')).verifySession(); if (s) await db.notification.updateMany({ where: { recipientId: s.userId, readAt: null }, data: { readAt: new Date() } }); const { revalidatePath } = await import('next/cache'); revalidatePath(dashboardPath + '/notifications'); }}>
            <button type="submit" className="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors flex items-center gap-2">
              <CheckCircle size={14} /> Tandai Semua Dibaca
            </button>
          </form>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-12 text-center">
          <Bell className="mx-auto text-slate-600 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-slate-400">Tidak Ada Notifikasi</h3>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id} className={`bg-slate-900 rounded-xl border p-4 transition-colors ${!n.readAt ? 'border-blue-900/50 bg-blue-950/20' : 'border-slate-800'}`}>
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 mt-2 rounded-full shrink-0 ${!n.readAt ? 'bg-blue-400' : 'bg-slate-700'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-white">{n.title}</h4>
                    <span className="text-xs text-slate-500 shrink-0">{new Date(n.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm text-slate-400">{n.message}</p>
                  {n.targetUrl && (
                    <Link href={n.targetUrl} className="text-xs text-blue-400 hover:text-blue-300 mt-2 inline-block">Lihat Detail →</Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
