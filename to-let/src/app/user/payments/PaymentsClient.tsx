"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api";
import { ReceiptModal, type ReceiptData } from "@/components/ReceiptModal";
import { Receipt } from "lucide-react";

interface Payment {
  id: string;
  amount: number;
  method: string;
  status: string;
  transactionId?: string | null;
  paidAt: string;
}

export function PaymentsClient() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: 0, method: "BKASH", transactionId: "" });
  const [saving, setSaving] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const searchParams = useSearchParams();

  // Pre-fill form when arriving from a bill's "Pay Now" link
  useEffect(() => {
    const bill = searchParams.get("bill");
    const amount = searchParams.get("amount");
    const type = searchParams.get("type");
    if (bill && amount && !showForm) {
      setForm((f) => ({ ...f, amount: Number(amount) || 0 }));
      setShowForm(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, showForm]);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: Payment[] }>("/payments");
      setPayments(res.items ?? []);
    } catch { setPayments([]); }
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          tenantId: "current",
          amount: form.amount,
          method: form.method,
          transactionId: form.transactionId || undefined,
        }),
      });

      // Show receipt for newly submitted payment
      setActiveReceipt({
        receiptNumber: `REC-${Date.now().toString().slice(-6)}`,
        date: new Date().toISOString(),
        userName: "User",
        unitNumber: "Resident Unit",
        amount: form.amount,
        method: form.method,
        transactionId: form.transactionId || null,
        purpose: "Rent / Utility Bill",
      });

      setForm({ amount: 0, method: "BKASH", transactionId: "" });
      setShowForm(false);
      load();
    } catch (err: any) { alert(err.message); }
    setSaving(false);
  }

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            TREASURY DISBURSEMENT
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Payments & Receipts
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Execute rent or utility disbursements and download authenticated digital receipts.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs self-start sm:self-auto"
        >
          {showForm ? "Cancel Payment" : "+ Make Payment"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              DIGITAL DISBURSEMENT
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Remit via bKash / Nagad / Direct Cash</h3>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 text-xs">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Disbursement Amount (৳)</label>
              <input
                type="number"
                value={form.amount || ""}
                onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
                placeholder="Amount"
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Payment Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm((f) => ({ ...f, method: e.target.value }))}
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              >
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CASH">Cash</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">TrxID / Reference Code</label>
              <input
                value={form.transactionId}
                onChange={(e) => setForm((f) => ({ ...f, transactionId: e.target.value }))}
                placeholder="Transaction ID"
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] font-mono focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
          >
            {saving ? "Processing…" : "Submit Payment Record"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />)}</div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No payment history found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">৳{p.amount.toLocaleString()}</span>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FAF8F5] border border-[#E6E1D8] text-[#586058]">
                    {p.method}
                  </span>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      p.status === "COMPLETED" ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]" : "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-[#586058] mt-1">
                  {p.transactionId ? `TrxID: ${p.transactionId} · ` : ""}Date: {new Date(p.paidAt).toLocaleDateString()}
                </p>
              </div>

              <button
                onClick={() =>
                  setActiveReceipt({
                    receiptNumber: `REC-${p.id.slice(-6).toUpperCase()}`,
                    date: p.paidAt,
                    userName: "User",
                    unitNumber: "Resident Unit",
                    amount: p.amount,
                    method: p.method,
                    transactionId: p.transactionId || null,
                    purpose: "Rent / Utility Bill",
                  })
                }
                className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#191C19] hover:border-[#191C19] transition-all flex items-center gap-1.5 shadow-2xs w-fit"
              >
                <Receipt className="size-3.5" /> View Receipt
              </button>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </section>
  );
}
