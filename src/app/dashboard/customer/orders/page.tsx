import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { ArrowLeft, Receipt, Package } from 'lucide-react';

export default async function CustomerOrdersPage() {
  const session = await verifySession();
  if (!session || session.role !== 'buyer') return null;

  const orders = await prisma.order.findMany({
    where: { customerId: session.userId },
    orderBy: { createdAt: 'desc' },
    include: { items: { include: { product: true } } }
  });

  const statusColors: Record<string, string> = {
    pending: 'bg-orange-900/50 text-orange-400',
    confirmed: 'bg-blue-900/50 text-blue-400',
    processing: 'bg-cyan-900/50 text-cyan-400',
    ready: 'bg-emerald-900/50 text-emerald-400',
    completed: 'bg-emerald-900/50 text-emerald-400',
    cancelled: 'bg-red-900/50 text-red-400',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard/customer" className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Pesanan Saya</h1>
          <p className="text-sm text-slate-400">Riwayat pembelian sparepart</p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-12 text-center">
          <Receipt className="mx-auto text-slate-600 mb-4" size={48} />
          <h3 className="text-lg font-semibold text-slate-400 mb-2">Belum Ada Pesanan</h3>
          <p className="text-sm text-slate-500 mb-6">Mulai belanja sparepart untuk motormu!</p>
          <Link href="/sparepart" className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors inline-flex items-center gap-2">
            <Package size={16} /> Cari Sparepart
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-colors">
              <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800">
                <div>
                  <span className="text-xs text-slate-500">Order #{order.id.slice(-8).toUpperCase()}</span>
                  <p className="text-sm text-slate-400">{new Date(order.createdAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusColors[order.status] || 'bg-slate-800 text-slate-400'}`}>
                    {order.status.toUpperCase()}
                  </span>
                  <span className="text-blue-400 font-bold">Rp {order.total.toLocaleString('id-ID')}</span>
                </div>
              </div>
              <ul className="divide-y divide-slate-800/50">
                {order.items.map(item => (
                  <li key={item.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                        <Package size={16} className="text-slate-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-200">{item.product.name}</p>
                        <p className="text-xs text-slate-500">x{item.quantity} @ Rp {item.unitPrice.toLocaleString('id-ID')}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-slate-300">Rp {(item.quantity * item.unitPrice).toLocaleString('id-ID')}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
