"use client";

import React, { useState } from "react";
import { ShoppingBag, Wrench, Plus } from "lucide-react";
import Link from "next/link";
import AdminOrdersClient, { type AdminOrderData } from "@/components/AdminOrdersClient";
import AdminBookingsClient, {
  type AdminBookingData,
  type WorkerOption,
} from "@/components/AdminBookingsClient";

export default function CashierRequestsTabs({
  initialOrders,
  initialBookings,
  workers,
  initialTab = "orders",
  isCashierView = true,
}: {
  initialOrders: AdminOrderData[];
  initialBookings: AdminBookingData[];
  workers: WorkerOption[];
  initialTab?: "orders" | "services";
  isCashierView?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<"orders" | "services">(initialTab);

  const pendingOrdersCount = initialOrders.filter((o) =>
    ["pending_wa_confirm", "pending", "confirmed", "processing", "ready"].includes(o.status)
  ).length;
  const activeServicesCount = initialBookings.filter((b) =>
    ["requested", "confirmed", "in_progress"].includes(b.status)
  ).length;

  return (
    <div className="space-y-5">
      {/* Switcher Tab: Pesanan Produk vs Jadwal Layanan */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2 rounded-2xl bg-surface border-2 border-border shadow-xs">
        <div className="grid grid-cols-2 gap-2 flex-1 max-w-xl">
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "orders"
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-foreground hover:bg-surface-hover"
            }`}
          >
            <ShoppingBag className="w-4 h-4 shrink-0" />
            <span>Pesanan Produk</span>
            {pendingOrdersCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                  activeTab === "orders"
                    ? "bg-white/20 text-white"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("services")}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "services"
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:text-foreground hover:bg-surface-hover"
            }`}
          >
            <Wrench className="w-4 h-4 shrink-0" />
            <span>Jadwal Layanan</span>
            {activeServicesCount > 0 && (
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                  activeTab === "services"
                    ? "bg-white/20 text-white"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {activeServicesCount}
              </span>
            )}
          </button>
        </div>

        <Link
          href="/dashboard/cashier/pos"
          className="btn-primary text-xs py-2.5 px-4 font-bold inline-flex items-center justify-center gap-2 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Nota Baru</span>
        </Link>
      </div>

      {/* Tab Content */}
      {activeTab === "orders" ? (
        <AdminOrdersClient
          initialOrders={initialOrders}
          apiEndpoint="/api/cashier/orders"
          newOrderHref="/dashboard/cashier/pos"
          isCashierView={isCashierView}
        />
      ) : (
        <AdminBookingsClient
          initialBookings={initialBookings}
          workers={workers}
          apiEndpoint="/api/cashier/bookings"
        />
      )}
    </div>
  );
}
