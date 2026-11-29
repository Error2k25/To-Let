"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function OwnerDashboard() {
  const [stats, setStats] = useState({ buildings: 0, units: 0, rent: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ total: number }>("/buildings").catch(() => ({ total: 0 })),
      apiRequest<{ total: number }>("/units").catch(() => ({ total: 0 })),
      apiRequest<{ items: Array<{ amount: number }> }>("/rent").catch(() => ({ items: [] })),
    ]).then(([b, u, r]) => {
      const totalRent = (r.items ?? []).reduce((sum, item) => sum + (item.amount || 0), 0);
      setStats({ buildings: b.total ?? 0, units: u.total ?? 0, rent: totalRent });
      setLoading(false);
    });
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Owner Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
        <StatCard title="Buildings" value={loading ? "…" : stats.buildings} />
        <StatCard title="Total units" value={loading ? "…" : stats.units} />
        <StatCard title="Total rent billed" value={loading ? "…" : `৳${stats.rent.toLocaleString()}`} />
      </div>

      <div className="mt-12">
        <h2 className="type-sign text-[clamp(1.5rem,3vw,2rem)] mb-4">Quick actions</h2>
        <div className="flex flex-wrap gap-4">
          <a href="/owner/buildings" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Manage buildings →
          </a>
          <a href="/owner/tenants" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Manage tenants →
          </a>
          <a href="/owner/rent" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Rent collection →
          </a>
          <a href="/owner/utilities" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Utility bills →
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
