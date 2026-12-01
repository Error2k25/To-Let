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
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FINANCIAL INTELLIGENCE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Financial Statements
          </h1>
        </div>
        <button
          onClick={() => window.print()}
          className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs w-fit"
        >
          Print / PDF Export
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8 sm:space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatCard title="Gross Rent Receipts" value={`৳${(report?.totalRentCollection ?? 0).toLocaleString()}`} />
            <StatCard title="Utility Collections" value={`৳${(report?.totalUtilityCollection ?? 0).toLocaleString()}`} />
            <StatCard title="Operating Outlays" value={`৳${(report?.totalExpenses ?? 0).toLocaleString()}`} />
            <StatCard
              title="Calculated Net Income"
              value={`৳${(report?.netIncome ?? 0).toLocaleString()}`}
              accent={true}
            />
          </div>

          <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              LEDGER VERIFICATION
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19] mb-6">
              Summary Breakdown ({report?.period || "Current Cycle"})
            </h2>
            <div className="divide-y divide-[#E6E1D8] text-xs">
              <div className="flex justify-between py-3">
                <span className="text-[#586058]">Total Gross Rent Receipts</span>
                <span className="font-medium text-[#191C19]">৳{(report?.totalRentCollection ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#586058]">Utility & Amenity Service Collections</span>
                <span className="font-medium text-[#191C19]">৳{(report?.totalUtilityCollection ?? 0).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-[#586058]">Maintenance & Architectural Operations Expense</span>
                <span className="font-medium text-[#C2361C]">
                  -৳{(report?.totalExpenses ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between py-4 text-sm font-semibold">
                <span className="text-[#191C19]">Calculated Net Balance</span>
                <span className="font-display text-lg font-normal text-[#4E6051]">৳{(report?.netIncome ?? 0).toLocaleString()}</span>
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
    <div className={`rounded-2xl border p-6 shadow-2xs ${accent ? "border-[#4E6051]/30 bg-[#4E6051]/5" : "border-[#E6E1D8] bg-white"}`}>
      <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088]">{title}</p>
      <p className={`mt-2 font-display text-2xl sm:text-3xl font-normal ${accent ? "text-[#4E6051]" : "text-[#191C19]"}`}>{value}</p>
    </div>
  );
}

