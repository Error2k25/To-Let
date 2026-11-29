"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface ReportData {
  period: string;
  totalRentCollection: number;
  totalUtilityCollection: number;
  totalExpenses: number;
  netIncome: number;
}

export default function AdminReports() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ReportData>("/admin/reports")
      .then((data) => setReport(data))
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Financial Reports</h1>
        <button
          onClick={() => window.print()}
          className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          Print / PDF Export
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Rent Collected" value={`৳${(report?.totalRentCollection ?? 0).toLocaleString()}`} />
            <StatCard title="Utilities Collected" value={`৳${(report?.totalUtilityCollection ?? 0).toLocaleString()}`} />
            <StatCard title="Total Expenses" value={`৳${(report?.totalExpenses ?? 0).toLocaleString()}`} />
            <StatCard
              title="Net Income"
              value={`৳${(report?.netIncome ?? 0).toLocaleString()}`}
              accent={true}
            />
          </div>

          <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
            <h2 className="text-xl font-bold mb-4">Summary Breakdown ({report?.period || "Monthly"})</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-line">
                <span className="text-muted">Total Gross Rent Receipts</span>
                <span className="font-bold text-ink">৳{(report?.totalRentCollection ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-line">
                <span className="text-muted">Utility Service Collections</span>
                <span className="font-bold text-ink">৳{(report?.totalUtilityCollection ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-line">
                <span className="text-muted">Maintenance & Operations Expense</span>
                <span className="font-bold text-accent-deep">
                  -৳{(report?.totalExpenses ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-3 font-bold text-base">
                <span>Calculated Net Balance</span>
                <span className="text-accent-deep">৳{(report?.netIncome ?? 0).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function StatCard({ title, value, accent }: { title: string; value: string | number; accent?: boolean }) {
  return (
    <div className={`rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] ${accent ? "bg-accent/15" : "bg-board"}`}>
      <p className="text-sm text-muted">{title}</p>
      <p className={`mt-1 text-2xl font-bold ${accent ? "text-accent-deep" : "text-ink"}`}>{value}</p>
    </div>
  );
}

