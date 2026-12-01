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
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            EXECUTIVE OVERSIGHT
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Platform Dashboard
          </h1>
        </div>
        <a
          href="/admin/users"
          className="flex shrink-0 items-center gap-1 rounded-full border border-[#E6E1D8] bg-white px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs w-fit"
        >
          Manage Users
        </a>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Registered Users" value={loading ? "…" : stats?.totalUsers ?? 0} />
        <StatCard title="Curated Buildings" value={loading ? "…" : stats?.totalBuildings ?? 0} />
        <StatCard title="Total Residential Units" value={loading ? "…" : stats?.totalUnits ?? 0} />
        <StatCard title="Rent Collected" value={loading ? "…" : `৳${(stats?.totalRentCollection ?? 0).toLocaleString()}`} />
      </div>

      <div className="mt-10 sm:mt-12 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
          OPERATIONAL DIRECTORIES
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19] mb-4">
          Direct Management Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/admin/users"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Users Directory →
          </a>
          <a
            href="/admin/buildings"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Building Assets →
          </a>
          <a
            href="/admin/reports"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Financial Statements →
          </a>
          <a
            href="/admin/notifications"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Broadcast Notification →
          </a>
        </div>
      </div>
    </section>
  );
}

function StatCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs">
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088]">{title}</p>
      <p className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#191C19]">{value}</p>
    </div>
  );
}
