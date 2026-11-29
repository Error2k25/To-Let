"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface PaymentRecord {
  id: string;
  tenantId: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string | null;
  paidAt: string;
  tenant?: { id: string; name: string; phone: string };
}

export default function AdminPayments() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ items: PaymentRecord[] }>("/admin/payments")
      .then((res) => setPayments(res.items ?? []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Platform Transactions</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 rounded-[22px]" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No transactions recorded yet.</p>
        </div>
      ) : (
        <div className="rounded-[22px] bg-board p-4 sm:p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-line">
                <th className="py-3 text-sm text-muted">Tenant</th>
                <th className="py-3 text-sm text-muted">Amount</th>
                <th className="py-3 text-sm text-muted">Method</th>
                <th className="py-3 text-sm text-muted">TrxID</th>
                <th className="py-3 text-sm text-muted">Status</th>
                <th className="py-3 text-sm text-muted">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-surface transition-colors">
                  <td className="py-3 font-semibold text-ink">{p.tenant?.name || p.tenantId}</td>
                  <td className="py-3 font-bold text-ink">৳{p.amount.toLocaleString()}</td>
                  <td className="py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-accent/20 text-accent-deep">
                      {p.method}
                    </span>
                  </td>
                  <td className="py-3 text-muted font-mono text-xs">{p.transactionId || "—"}</td>
                  <td className="py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                        p.status === "COMPLETED"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="py-3 text-muted text-xs">
                    {new Date(p.paidAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
