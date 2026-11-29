"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Trash2, Plus } from "lucide-react";

interface UtilityBill {
  id: string;
  type: string;
  period: string;
  totalAmount: number;
  status: string;
  meterReading?: number | null;
  splitMode: string;
  createdAt: string;
}

export default function OwnerUtilities() {
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ type: "ELECTRICITY", period: "", totalAmount: 0, splitMode: "EQUAL" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(f => ({ ...f, period: new Date().toISOString().slice(0, 7) }));
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: UtilityBill[] }>("/utilities");
      setBills(res.items ?? []);
    } catch { setBills([]); }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/utilities", { method: "POST", body: JSON.stringify(form) });
      setForm({ type: "ELECTRICITY", period: new Date().toISOString().slice(0, 7), totalAmount: 0, splitMode: "EQUAL" });
      setShowForm(false);
      load();
    } catch (err: any) { alert(err.message); }
    setSaving(false);
  }

  async function handleDeleteBill(id: string) {
    if (!confirm("Are you sure you want to delete this utility bill?")) return;
    try {
      await apiRequest(`/utilities/${id}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete utility bill");
    }
  }

  async function handleToggleStatus(id: string, currentStatus: string) {
    const nextStatus = currentStatus === "PAID" ? "UNPAID" : "PAID";
    try {
      await apiRequest(`/utilities/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update bill status");
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Utility Bills</h1>
        <button onClick={() => setShowForm(!showForm)} className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
          {showForm ? "Cancel" : "+ Create Bill"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Utility Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg">
                <option value="ELECTRICITY">Electricity</option>
                <option value="GAS">Gas</option>
                <option value="WATER">Water</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Billing Period (YYYY-MM)</label>
              <input value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} placeholder="2026-03" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Total Amount (৳)</label>
              <input type="number" value={form.totalAmount || ""} onChange={e => setForm(f => ({ ...f, totalAmount: Number(e.target.value) }))} placeholder="Amount" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Split Mode</label>
              <select value={form.splitMode} onChange={e => setForm(f => ({ ...f, splitMode: e.target.value }))} className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg">
                <option value="EQUAL">Equal Split</option>
                <option value="CUSTOM">Custom</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={saving} className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50">
            {saving ? "Saving…" : "Create Utility Bill"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-[22px]" />)}</div>
      ) : bills.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No utility bills recorded yet. Create a bill to split among tenants.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map(b => (
            <div key={b.id} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">{b.type} — {b.period}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${b.status === "PAID" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">Amount: ৳{b.totalAmount.toLocaleString()} · Split: {b.splitMode}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleStatus(b.id, b.status)}
                  className={`rounded-full border-2 border-ink px-3 py-1.5 text-xs font-bold transition-colors ${
                    b.status === "PAID"
                      ? "bg-green-100 text-green-800 hover:bg-green-200"
                      : "hover:bg-ink hover:text-board"
                  }`}
                >
                  {b.status === "PAID" ? "Mark Unpaid" : "Mark Paid"}
                </button>
                <button
                  onClick={() => handleDeleteBill(b.id)}
                  className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold text-accent-deep hover:bg-accent-deep hover:text-board transition-colors flex items-center gap-1"
                  title="Delete Utility Bill"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
