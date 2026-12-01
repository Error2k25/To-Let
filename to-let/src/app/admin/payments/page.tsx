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
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            TREASURY & AUDIT
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Platform Transactions
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No transactions recorded in ledger yet.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E1D8] bg-[#FAF8F5]">
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Tenant</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Amount</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Channel</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Trx Reference</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Ledger Status</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Settled Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D8]">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-xs text-[#191C19]">{p.tenant?.name || p.tenantId}</td>
                    <td className="py-3.5 px-4 font-display text-sm font-normal text-[#191C19]">৳{p.amount.toLocaleString()}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border border-[#E6E1D8] bg-[#FAF8F5] text-[#586058]">
                        {p.method}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#889088] font-mono text-xs">{p.transactionId || "—"}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${
                          p.status === "COMPLETED"
                            ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                            : "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[#889088] text-xs">
                      {new Date(p.paidAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
