"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function TenantDashboard() {
  const [stats, setStats] = useState({ rentDue: 0, utilityDue: 0, pendingMaintenance: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ items: Array<{ amount: number; paidAmount: number; status: string }> }>("/rent?status=UNPAID").catch(() => ({ items: [] })),
      apiRequest<{ items: Array<{ totalAmount: number; status: string }> }>("/utilities?status=UNPAID").catch(() => ({ items: [] })),
      apiRequest<{ total: number }>("/maintenance?status=OPEN").catch(() => ({ total: 0 })),
    ]).then(([r, u, m]) => {
      const rentDue = (r.items ?? []).reduce((sum, item) => sum + (item.amount - (item.paidAmount || 0)), 0);
      const utilityDue = (u.items ?? []).reduce((sum, item) => sum + item.totalAmount, 0);
      setStats({ rentDue, utilityDue, pendingMaintenance: m.total ?? 0 });
      setLoading(false);
    });
  }, []);

  return (
    <section className="px-4 sm:px-8 xl:px-12 py-8 sm:py-16">
      <div className="mb-8 sm:mb-12 flex items-center justify-between gap-4 sm:gap-6">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Tenant Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
        <StatCard title="Rent Due" value={loading ? "…" : `৳${stats.rentDue.toLocaleString()}`} />
        <StatCard title="Utilities Due" value={loading ? "…" : `৳${stats.utilityDue.toLocaleString()}`} />
        <StatCard title="Open Maintenance" value={loading ? "…" : stats.pendingMaintenance} />
      </div>

      <div className="mt-12 sm:mt-16">
        <h2 className="type-sign text-[clamp(1.5rem,3vw,2rem)] mb-4 sm:mb-6">Quick actions</h2>
        <div className="flex flex-wrap gap-4">
          <a href="/tenant/bills" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            View bills →
          </a>
          <a href="/tenant/payments" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Pay rent / bills →
          </a>
          <a href="/tenant/maintenance" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Request maintenance →
          </a>
          <a href="/tenant/disputes" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Utility disputes →
          </a>
        </div>
      </div>
    </section>
  );
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-[22px] bg-board p-4 sm:p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
      <p className="text-sm sm:text-base text-muted">{title}</p>
      <p className="mt-1 text-[clamp(1.5rem,3vw,2rem)] font-bold text-ink">{value}</p>
    </div>
  );
}
