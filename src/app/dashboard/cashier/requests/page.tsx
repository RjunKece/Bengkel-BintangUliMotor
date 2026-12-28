import { verifySession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import CashierRequestsTabs from "@/components/CashierRequestsTabs";
import type { AdminOrderData } from "@/components/AdminOrdersClient";
import type { AdminBookingData, WorkerOption } from "@/components/AdminBookingsClient";

function formatWibDate(dateVal: Date): string {
  try {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const utc = dateVal.getTime() + dateVal.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 3600000 * 7);
    const day = String(wib.getDate()).padStart(2, "0");
    const month = months[wib.getMonth()] || "Bln";
    const year = wib.getFullYear();
    const hours = String(wib.getHours()).padStart(2, "0");
    const mins = String(wib.getMinutes()).padStart(2, "0");
    return `${day} ${month} ${year}, ${hours}:${mins} WIB`;
  } catch {
    return dateVal.toISOString();
  }
}

function formatIndoDate(dateVal: Date): string {
  try {
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    const utc = dateVal.getTime() + dateVal.getTimezoneOffset() * 60000;
    const wib = new Date(utc + 3600000 * 7);
    const day = String(wib.getDate()).padStart(2, "0");
    const month = months[wib.getMonth()] || "Bln";
    const year = wib.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return dateVal.toISOString();
  }
}

export default async function CashierRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await verifySession();
  if (!session) {
    redirect("/login?returnUrl=/dashboard/cashier/requests");
  }
  if (!["cashier", "admin"].includes(session.role)) {
    redirect("/account");
  }

  const sp = await searchParams;
  const initialTab = sp?.tab === "services" ? "services" : "orders";

  const [rawOrders, rawBookings, rawWorkers] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        items: { include: { product: true } },
        customer: { select: { name: true, phone: true } },
      },
    }),
    prisma.booking.findMany({
      orderBy: { date: "desc" },
      include: { worker: { select: { id: true, name: true } } },
    }),
    prisma.user.findMany({
      where: { role: "worker" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const orders: AdminOrderData[] = rawOrders.map((order) => ({
    id: order.id,
    customerName: order.customer?.name || order.customerName || "Pelanggan Walk-in",
    customerPhone: order.customer?.phone || order.customerPhone || null,
    status: order.status,
    total: order.total,
    formattedDate: formatWibDate(order.createdAt),
    createdAt: order.createdAt.toISOString(),
    items: order.items.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      productName: item.product?.name || "Produk Bengkel",
    })),
  }));

  const bookings: AdminBookingData[] = rawBookings.map((b) => ({
    id: b.id,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    vehicle: b.vehicle,
    formattedDate: formatIndoDate(b.date),
    time: b.time,
    serviceType: b.serviceType,
    complaint: b.complaint,
    status: b.status,
    workerId: b.workerId,
    workerName: b.worker?.name || null,
  }));

  const workers: WorkerOption[] = rawWorkers;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/cashier"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-primary transition-colors mb-2 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
        </Link>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground font-display flex items-center gap-2.5">
          <ClipboardList className="w-7 h-7 text-primary" />
          Pesanan &amp; Layanan
        </h1>
        <p className="text-sm text-muted mt-1">
          Kelola pesanan produk pelanggan dan jadwal layanan servis motor di satu tempat supaya lebih cepat dan tidak membingungkan.
        </p>
      </div>

      <CashierRequestsTabs
        initialOrders={orders}
        initialBookings={bookings}
        workers={workers}
        initialTab={initialTab}
        isCashierView={session.role === "cashier"}
      />
    </div>
  );
}
