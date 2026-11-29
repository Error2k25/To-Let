"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

export default function CaretakerDashboard() {
  const [stats, setStats] = useState({ buildings: 0, maintenance: 0, tenants: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ total: number }>("/buildings").catch(() => ({ total: 0 })),
      apiRequest<{ total: number }>("/maintenance?status=OPEN").catch(() => ({ total: 0 })),
      apiRequest<{ total: number }>("/tenants").catch(() => ({ total: 0 })),
    ]).then(([b, m, t]) => {
      setStats({ buildings: b.total ?? 0, maintenance: m.total ?? 0, tenants: t.total ?? 0 });
      setLoading(false);
    });
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Caretaker Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
        <StatCard title="Buildings" value={loading ? "…" : stats.buildings} />
        <StatCard title="Tenants" value={loading ? "…" : stats.tenants} />
        <StatCard title="Open Maintenance" value={loading ? "…" : stats.maintenance} />
      </div>

      <div className="mt-12">
        <h2 className="type-sign text-[clamp(1.5rem,3vw,2rem)] mb-4">Quick actions</h2>
        <div className="flex flex-wrap gap-4">
          <a href="/caretaker/meters" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Record meter readings →
          </a>
          <a href="/caretaker/maintenance" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            Maintenance requests →
          </a>
          <a href="/caretaker/tenants" className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            View tenants →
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
