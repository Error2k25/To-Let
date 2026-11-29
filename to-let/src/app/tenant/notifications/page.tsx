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
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Notifications & Alerts</h1>
          <p className="text-muted text-sm mt-1">
            Rent due reminders, overdue notices, utility bills, and building announcements.
          </p>
        </div>
        <button
          onClick={markAllRead}
          className="rounded-full border-2 border-ink px-4 py-2 text-xs font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          Mark all as read
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 max-w-3xl">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="rounded-[22px] bg-board p-8 border-2 border-ink shadow-[4px_4px_0_var(--ink)] text-center max-w-3xl">
          <Bell className="size-10 text-muted mx-auto mb-2 opacity-50" />
          <p className="text-muted font-medium">No notifications yet. You are all caught up!</p>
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
                className={`rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] cursor-pointer transition-colors ${
                  isRead ? "bg-board" : "bg-accent/10 border-accent-deep"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={`p-2.5 rounded-full shrink-0 ${
                      isRead ? "bg-bg text-muted" : "bg-accent text-ink"
                    }`}
                  >
                    <Icon className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className={`font-bold text-base ${isRead ? "text-ink" : "text-accent-deep"}`}>
                        {n.title}
                      </h2>
                      <span className="text-xs text-muted shrink-0">
                        {new Date(n.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted mt-1">{n.body}</p>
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
