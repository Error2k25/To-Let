"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface BillItem {
  id: string;
  type: string;
  period: string;
  amount: number;
  status: string;
  source: "rent" | "utility";
}

export default function TenantBills() {
  const [bills, setBills] = useState<BillItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiRequest<{ items: Array<{ id: string; month: string; amount: number; paidAmount: number; status: string }> }>("/rent").catch(() => ({ items: [] })),
      apiRequest<{ items: Array<{ id: string; type: string; period: string; totalAmount: number; status: string }> }>("/utilities").catch(() => ({ items: [] })),
    ]).then(([r, u]) => {
      const rentBills: BillItem[] = (r.items ?? []).map(item => ({
        id: item.id,
        type: `Rent — ${item.month}`,
        period: item.month,
        amount: item.amount,
        status: item.status,
        source: "rent",
      }));
      const utilBills: BillItem[] = (u.items ?? []).map(item => ({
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

  const statusColor: Record<string, string> = {
    PAID: "bg-green-100 text-green-800",
    PARTIAL: "bg-yellow-100 text-yellow-800",
    UNPAID: "bg-red-100 text-red-800",
  };

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">My Bills</h1>
        <a href="/tenant/payments" className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
          Make Payment →
        </a>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-[22px]" />)}</div>
      ) : bills.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No bills found for your account.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map(b => (
            <div key={`${b.source}-${b.id}`} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">{b.type}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor[b.status] ?? "bg-surface text-ink"}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">Period: {b.period} · Amount: ৳{b.amount.toLocaleString()}</p>
              </div>
              {b.status !== "PAID" && (
                <a href="/tenant/payments" className="text-xs font-semibold rounded-full border-2 border-ink px-3 py-1.5 hover:bg-ink hover:text-board">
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
