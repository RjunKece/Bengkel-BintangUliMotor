import { verifySession } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Receipt, Package } from 'lucide-react';
import OrdersListClient, { type OrderData } from '@/components/OrdersListClient';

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

export default async function AccountOrdersPage() {
  const session = await verifySession();
  
  if (!session) {
    redirect('/login?redirect=/account/orders');
  }

  if (session.role === 'admin') {
    redirect('/dashboard/admin');
  }

  if (session.role === 'worker') {
    redirect('/dashboard/worker');
  }

  const rawOrders = await prisma.order.findMany({
    where: { customerId: session.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  // Serialize orders safely for client component to prevent any hydration or null crashes
  const orders: OrderData[] = rawOrders.map((o) => ({
    id: o.id,
    createdAt: o.createdAt.toISOString(),
    formattedDate: formatWibDate(o.createdAt),
    status: o.status,
    total: o.total,
    notes: null,
    items: o.items.map((it) => ({
      id: it.id,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      product: {
        id: it.product?.id || it.productId || `part-${it.id}`,
        name: it.product?.name || (it as any).productName || 'Onderdil Motor',
        description: it.product?.description || null,
      },
    })),
  }));

  const waPhone = process.env.NEXT_PUBLIC_WHATSAPP_BENGKEL || '6281234567890';

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-8 md:py-12">
      <div className="mb-8">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-primary mb-4 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Menu Akun
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
              <Receipt className="w-7 h-7 text-primary" />
              Pesanan Onderdil Saya
            </h1>
            <p className="text-sm text-muted mt-1">
              Pantau status penyiapan onderdil di rak bengkel dan rincian pengambilan barang.
            </p>
          </div>
          <Link
            href="/sparepart"
            className="btn-primary text-xs py-2 px-3.5 inline-flex items-center gap-1.5 self-start sm:self-auto shadow-xs font-bold"
          >
            <Package className="w-4 h-4" />
            + Beli Onderdil Baru
          </Link>
        </div>
      </div>

      <OrdersListClient orders={orders} waPhone={waPhone} />
    </div>
  );
}
