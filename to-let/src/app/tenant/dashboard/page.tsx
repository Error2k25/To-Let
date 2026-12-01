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
    <section>
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            RESIDENCE PORTAL
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Resident Tenancy Suite
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
        <StatCard title="Outstanding Rent Dues" value={loading ? "…" : `৳${stats.rentDue.toLocaleString()}`} />
        <StatCard title="Utility Invoices Due" value={loading ? "…" : `৳${stats.utilityDue.toLocaleString()}`} />
        <StatCard title="Open Maintenance Tickets" value={loading ? "…" : stats.pendingMaintenance} />
      </div>

      <div className="mt-10 sm:mt-12 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
        <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
          OPERATIONAL DIRECTORIES
        </span>
        <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19] mb-4">
          Direct Resident Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <a
            href="/tenant/bills"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Review Statements →
          </a>
          <a
            href="/tenant/payments"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Remit Payment →
          </a>
          <a
            href="/tenant/maintenance"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Dispatch Maintenance Ticket →
          </a>
          <a
            href="/tenant/disputes"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Utility Reconciliation →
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
