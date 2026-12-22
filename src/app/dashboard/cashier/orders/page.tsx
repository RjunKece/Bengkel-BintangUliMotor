import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ShoppingCart, Plus } from 'lucide-react';
import AdminOrdersClient, { type AdminOrderData } from '@/components/AdminOrdersClient';

function formatWibDate(dateVal: Date): string {
  try {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const utc = dateVal.getTime() + dateVal.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 3600000 * 7);
    const day = String(wib.getDate()).padStart(2, '0');
    const month = months[wib.getMonth()] || 'Bln';
    const year = wib.getFullYear();
    const hours = String(wib.getHours()).padStart(2, '0');
    const mins = String(wib.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year}, ${hours}:${mins} WIB`;
  } catch {
    return dateVal.toISOString();
  }
}

export default async function CashierOrdersPage() {
  const session = await verifySession();
  if (!session) {
    redirect('/login?returnUrl=/dashboard/cashier/orders');
  }
  if (!['cashier', 'admin'].includes(session.role)) {
    redirect(session.role === 'worker' ? '/dashboard/worker' : '/account');
  }

  const rawOrders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      items: { include: { product: true } },
      customer: { select: { name: true, phone: true } },
    },
  });

  const orders: AdminOrderData[] = rawOrders.map((order) => ({
    id: order.id,
    customerName: order.customer?.name || order.customerName || 'Pelanggan Walk-in',
    customerPhone: order.customer?.phone || order.customerPhone || null,
    status: order.status,
    total: order.total,
    formattedDate: formatWibDate(order.createdAt),
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      productName: item.product?.name || 'Onderdil Motor',
    })),
  }));

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/cashier"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda Kasir
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
            <ShoppingCart className="w-7 h-7 text-primary" />
            Pesanan Barang Pelanggan
          </h1>
          <p className="text-sm text-muted mt-1">
            Konfirmasi pesanan online, siapkan barang di rak, tandai siap diambil, dan terima pelunasan di toko.
          </p>
        </div>

        <Link
          href="/dashboard/cashier/pos"
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center gap-2 shadow-xs shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Buat Nota Baru</span>
        </Link>
      </div>

      <AdminOrdersClient
        initialOrders={orders}
        apiEndpoint="/api/cashier/orders"
        newOrderHref="/dashboard/cashier/pos"
        isCashierView={session.role === 'cashier'}
      />
    </div>
  );
}
