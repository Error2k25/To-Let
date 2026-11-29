"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface Stats {
  totalUsers: number;
  totalBuildings: number;
  totalUnits: number;
  totalTenants: number;
  totalRentCollection: number;
  totalOutstanding: number;
  totalExpenses: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<Stats>("/admin")
      .then(d => setStats(d))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Platform Dashboard</h1>
        <a href="/admin/users" className="flex shrink-0 items-center gap-1 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
          Manage users
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={loading ? "…" : stats?.totalUsers ?? 0} />
        <StatCard title="Buildings" value={loading ? "…" : stats?.totalBuildings ?? 0} />
        <StatCard title="Total Units" value={loading ? "…" : stats?.totalUnits ?? 0} />
        <StatCard title="Rent Collected" value={loading ? "…" : `৳${(stats?.totalRentCollection ?? 0).toLocaleString()}`} />
      </div>

      <div className="mt-12">
        <h2 className="type-sign text-[clamp(1.5rem,3vw,2rem)] mb-4">Quick Links</h2>
        <div className="flex flex-wrap gap-4">
          <a href="/admin/users" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Users →
          </a>
          <a href="/admin/buildings" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Buildings →
          </a>
          <a href="/admin/reports" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Financial Reports →
          </a>
          <a href="/admin/notifications" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Broadcast Notification →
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
