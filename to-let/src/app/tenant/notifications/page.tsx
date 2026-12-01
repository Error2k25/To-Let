"use client";
import { useEffect, useState } from "react";
import { Bell, AlertCircle, CheckCircle2, Megaphone, Wrench } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface NotificationItem {
  id: string;
  title: string;
  body: string;
  type: string;
  createdAt: string;
  readAt: string | null;
}

export default function TenantNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: NotificationItem[] }>("/notifications?limit=30");
      setNotifications(res.items || []);
    } catch {
      setNotifications([]);
    }
    setLoading(false);
  }

  async function markAllRead() {
    try {
      await apiRequest("/notifications/read-all", { method: "POST" });
      loadNotifications();
    } catch (err: any) {
      alert(err.message || "Failed to mark all as read");
    }
  }

  async function toggleRead(id: string, isRead: boolean) {
    if (isRead) return;
    try {
      await apiRequest(`/notifications/${id}/read`, { method: "PATCH" });
      loadNotifications();
    } catch (err: any) {
      console.error(err);
    }
  }

  const iconMap: Record<string, any> = {
    RENT_DUE: AlertCircle,
    ANNOUNCEMENT: Megaphone,
    UTILITY_BILL: Bell,
    PAYMENT_CONFIRMED: CheckCircle2,
    MAINTENANCE_UPDATE: Wrench,
  };

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            RESIDENTIAL BULLETINS
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Notifications & Bulletins
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Rent statements, utility assessments, maintenance updates, and community alerts.
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shrink-0 shadow-2xs self-start sm:self-auto"
        >
          Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 max-w-3xl">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs max-w-3xl">
          <Bell className="size-8 text-[#889088] mx-auto mb-2 opacity-50" />
          <p className="text-sm text-[#586058]">No notifications yet. You are all caught up!</p>
        </div>
      ) : (
        <div className="space-y-4 max-w-3xl">
          {notifications.map((n) => {
            const Icon = iconMap[n.type] || Bell;
            const isRead = Boolean(n.readAt);

            return (
              <div
                key={n.id}
                onClick={() => toggleRead(n.id, isRead)}
                className={`rounded-2xl p-5 sm:p-6 border transition-all cursor-pointer shadow-2xs ${
                  isRead
                    ? "bg-white border-[#E6E1D8] hover:border-[#191C19]/30"
                    : "bg-[#FAF8F5] border-[#A46944]/40"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`p-2.5 rounded-full shrink-0 border ${
                      isRead
                        ? "bg-[#FAF8F5] border-[#E6E1D8] text-[#889088]"
                        : "bg-[#191C19] border-[#191C19] text-[#FAF8F5]"
                    }`}
                  >
                    <Icon className="size-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className={`font-display text-base font-normal ${isRead ? "text-[#191C19]" : "text-[#191C19] font-medium"}`}>
                        {n.title}
                      </h2>
                      <span className="text-[11px] text-[#889088] shrink-0">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#586058] mt-1 leading-relaxed">{n.body}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
