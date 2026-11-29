"use client";
import { useEffect, useState } from "react";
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

export default function TenantPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: 0, method: "BKASH", transactionId: "" });
  const [saving, setSaving] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: Payment[] }>("/payments");
      setPayments(res.items ?? []);
    } catch { setPayments([]); }
    setLoading(false);
  }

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
        tenantName: "Tenant",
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
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Payments & Receipts</h1>
          <p className="text-muted text-sm mt-1">
            Make rent or utility payments and download official digital receipts.
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
          {showForm ? "Cancel" : "+ Make Payment"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h3 className="font-bold text-lg">Pay via bKash / Nagad / Cash</h3>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Amount (৳)</label>
              <input type="number" value={form.amount || ""} onChange={e => setForm(f => ({ ...f, amount: Number(e.target.value) }))} placeholder="Amount" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Method</label>
              <select value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))} className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg">
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="CASH">Cash</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">TrxID / Reference</label>
              <input value={form.transactionId} onChange={e => setForm(f => ({ ...f, transactionId: e.target.value }))} placeholder="Transaction ID" className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50">
            {saving ? "Processing…" : "Submit Payment"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-[22px]" />)}</div>
      ) : payments.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No payment history found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map(p => (
            <div key={p.id} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">৳{p.amount.toLocaleString()}</span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-accent/20 text-accent-deep">
                    {p.method}
                  </span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${p.status === "COMPLETED" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">
                  {p.transactionId ? `TrxID: ${p.transactionId} · ` : ""}Date: {new Date(p.paidAt).toLocaleDateString()}
                </p>
              </div>

              <button
                onClick={() =>
                  setActiveReceipt({
                    receiptNumber: `REC-${p.id.slice(-6).toUpperCase()}`,
                    date: p.paidAt,
                    tenantName: "Tenant",
                    unitNumber: "Resident Unit",
                    amount: p.amount,
                    method: p.method,
                    transactionId: p.transactionId || null,
                    purpose: "Rent / Utility Bill",
                  })
                }
                className="rounded-full border-2 border-ink px-4 py-2 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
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
