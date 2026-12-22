"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Package,
  Wrench,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  CheckCheck,
  Sparkles,
  Inbox,
  Bike,
} from "lucide-react";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  readAt: string | Date | null;
  targetUrl?: string | null;
  priority: string;
  createdAt: string | Date;
}

interface NotificationsClientProps {
  initialNotifications: NotificationItem[];
}

export default function NotificationsClient({
  initialNotifications,
}: NotificationsClientProps) {
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [activeTab, setActiveTab] = useState<
    "all" | "unread" | "orders" | "services"
  >("all");
  const [isMarkingAll, setIsMarkingAll] = useState(false);

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === "unread") return !n.readAt;
    if (activeTab === "orders")
      return n.type.toLowerCase().includes("order");
    if (activeTab === "services")
      return (
        n.type.toLowerCase().includes("booking") ||
        n.type.toLowerCase().includes("service") ||
        n.type.toLowerCase().includes("work")
      );
    return true;
  });

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);
    // Optimistic update
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: new Date().toISOString() }))
    );

    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
    } catch {
      // Revert if network failed
    } finally {
      setIsMarkingAll(false);
    }
  };

  const handleMarkOneRead = async (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
    );

    try {
      await fetch("/api/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId: id }),
      });
    } catch {
      // Ignore
    }
  };

  const formatRelativeTime = (dateInput: string | Date) => {
    const d = new Date(dateInput);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Baru saja";
    if (diffMins < 60) return `${diffMins} menit lalu`;
    if (diffHours < 24) return `${diffHours} jam lalu`;
    if (diffDays === 1) return "Kemarin";
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return d.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getNotificationIcon = (n: NotificationItem) => {
    const t = n.type.toLowerCase();
    if (t.includes("order")) {
      return <Package className="w-4 h-4 text-primary" />;
    }
    if (t.includes("booking") || t.includes("service")) {
      return <Wrench className="w-4 h-4 text-emerald-600" />;
    }
    if (n.priority === "high" || t.includes("reminder")) {
      return <AlertTriangle className="w-4 h-4 text-amber-600" />;
    }
    return <Sparkles className="w-4 h-4 text-blue-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Category Tabs & Mark All Read */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Semua ({notifications.length})
          </button>
          <button
            onClick={() => setActiveTab("unread")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "unread"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            Belum Dibaca
            {unreadCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full bg-red-500 text-white text-[10px] font-black">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("orders")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "orders"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            📦 Pesanan Onderdil
          </button>
          <button
            onClick={() => setActiveTab("services")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "services"
                ? "bg-primary text-white shadow-xs"
                : "bg-surface hover:bg-surface-hover text-muted border border-border"
            }`}
          >
            🛠️ Servis & Booking
          </button>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={isMarkingAll}
            className="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary-hover font-semibold cursor-pointer self-start sm:self-auto"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Tandai Semua Sudah Dibaca
          </button>
        )}
      </div>

      {/* Notifications List */}
      {filteredNotifications.length === 0 ? (
        <div className="classic-card p-12 text-center">
          <Inbox className="w-12 h-12 text-muted/30 mx-auto mb-3" />
          <h3 className="font-bold text-foreground text-base mb-1">
            Tidak Ada Notifikasi
          </h3>
          <p className="text-xs text-muted max-w-sm mx-auto">
            {activeTab === "unread"
              ? "Semua notifikasi telah Anda baca. Kami akan memberi tahu Anda jika ada pembaruan terkait pesanan atau servis."
              : "Belum ada riwayat notifikasi untuk kategori ini."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => {
            const isUnread = !notif.readAt;

            return (
              <div
                key={notif.id}
                className={`classic-card p-4 md:p-5 flex items-start gap-4 transition-all border ${
                  isUnread
                    ? "border-primary/40 bg-gradient-to-r from-primary-light/40 via-surface to-surface shadow-xs"
                    : "border-border hover:border-border/80"
                }`}
              >
                {/* Category Icon */}
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                    isUnread
                      ? "bg-surface border-primary/30 shadow-xs"
                      : "bg-surface-hover border-border"
                  }`}
                >
                  {getNotificationIcon(notif)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <h4
                        className={`text-sm ${
                          isUnread
                            ? "font-black text-foreground"
                            : "font-semibold text-foreground/90"
                        }`}
                      >
                        {notif.title}
                      </h4>
                      {isUnread && (
                        <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 animate-pulse" />
                      )}
                    </div>
                    <span className="text-[11px] text-muted whitespace-nowrap shrink-0 flex items-center gap-1 font-mono">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(notif.createdAt)}
                    </span>
                  </div>

                  <p className="text-xs text-muted leading-relaxed mb-3">
                    {notif.message}
                  </p>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3">
                    {notif.targetUrl && (
                      <Link
                        href={notif.targetUrl}
                        onClick={() => handleMarkOneRead(notif.id)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      >
                        Lihat Rincian <ArrowRight className="w-3 h-3" />
                      </Link>
                    )}

                    {isUnread && (
                      <button
                        onClick={() => handleMarkOneRead(notif.id)}
                        className="text-[11px] text-muted hover:text-foreground cursor-pointer font-medium"
                      >
                        Tandai sudah dibaca
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
