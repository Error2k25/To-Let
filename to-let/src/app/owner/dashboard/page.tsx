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
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            PORTFOLIO OVERVIEW
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Owner Portfolio Desk
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
        <StatCard title="Real Estate Assets" value={loading ? "…" : stats.buildings} />
        <StatCard title="Residential Suites" value={loading ? "…" : stats.units} />
        <StatCard title="Total Rent Invoiced" value={loading ? "…" : `৳${stats.rent.toLocaleString()}`} />
      </div>

      <div className="mt-10 sm:mt-12 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
          OPERATIONAL DIRECTORIES
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19] mb-4">
          Direct Property Management Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/owner/buildings"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Manage Buildings →
          </a>
          <a
            href="/owner/tenants"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Resident Directory →
          </a>
          <a
            href="/owner/rent"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Rent Invoicing & Ledger →
          </a>
          <a
            href="/owner/utilities"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Utility Statements →
          </a>
          <a
            href="/owner/reports"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Financial Analytics →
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
