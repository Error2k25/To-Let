"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api";

interface BillItem {
  id: string;
  type: string;
  period: string;
  amount: number;
  status: string;
  source: "rent" | "utility";
}

export function BillsClient() {
  const [bills, setBills] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const searchParams = useSearchParams();
  const sourceFilter = searchParams.get("source") as "rent" | "utility" | null;

  useEffect(() => {
    Promise.all([
      apiRequest<{ items: Array<{ id: string; month: string; amount: number; paidAmount: number; status: string }> }>("/rent").catch(() => ({ items: [] })),
      apiRequest<{ items: Array<{ id: string; type: string; period: string; totalAmount: number; status: string }> }>("/utilities").catch(() => ({ items: [] })),
    ]).then(([r, u]) => {
      const rentBills: BillItem[] = (r.items ?? []).map((item) => ({
        id: item.id,
        type: `Rent — ${item.month}`,
        period: item.month,
        amount: item.amount,
        status: item.status,
        source: "rent",
      }));
      const utilBills: BillItem[] = (u.items ?? []).map((item) => ({
        id: item.id,
        type: `${item.type} Bill`,
        period: item.period,
        amount: item.totalAmount,
        status: item.status,
        source: "utility",
      }));
      setBills([...rentBills, ...utilBills]);
      setLoading(false);
    });
  }, []);

  const filteredBills = sourceFilter ? bills.filter((b) => b.source === sourceFilter) : bills;

  const statusBadgeStyle: Record<string, string> = {
    PAID: "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]",
    PARTIAL: "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]",
    UNPAID: "border-[#F5C2B8] bg-[#FDF2F0] text-[#C2361C]",
  };

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            ACCOUNT BILLING
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Invoices & Statements
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Review rent statements and utility billing allocated to your residential suite.
          </p>
        </div>
        <a
          href="/user/payments"
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs self-start sm:self-auto"
        >
          Make Payment →
        </a>
      </div>

      {/* Source filter chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/user/bills"
          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-all ${
            !sourceFilter
              ? "border-[#191C19] bg-[#191C19] text-[#FAF8F5]"
              : "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058] hover:border-[#191C19]"
          }`}
        >
          All
        </Link>
        <Link
          href="/user/bills?source=rent"
          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-all ${
            sourceFilter === "rent"
              ? "border-[#191C19] bg-[#191C19] text-[#FAF8F5]"
              : "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058] hover:border-[#191C19]"
          }`}
        >
          Rent
        </Link>
        <Link
          href="/user/bills?source=utility"
          className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider transition-all ${
            sourceFilter === "utility"
              ? "border-[#191C19] bg-[#191C19] text-[#FAF8F5]"
              : "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058] hover:border-[#191C19]"
          }`}
        >
          Utilities
        </Link>
      </div>

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
        ))}</div>
      ) : filteredBills.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">
            {sourceFilter ? `No ${sourceFilter} bills found for your residence.` : "No statements or bills found for your residence."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBills.map((b) => (
            <div
              key={`${b.source}-${b.id}`}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">{b.type}</span>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeStyle[b.status] ?? "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058]"}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-xs text-[#586058] mt-1">
                  Period: {b.period} &middot; Invoice Amount: <strong className="text-[#191C19] font-medium">৳{b.amount.toLocaleString()}</strong>
                </p>
              </div>
              {b.status !== "PAID" && (
                <a
                  href={`/user/payments?bill=${b.id}&amount=${b.amount}&type=${b.source}`}
                  className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs w-fit"
                >
                  Pay Now
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
