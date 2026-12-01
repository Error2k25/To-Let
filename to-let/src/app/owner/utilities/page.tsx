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
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            UTILITIES & DISPATCH
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Utility Statements & Invoices
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Reconcile electricity, gas, and water expenditures across portfolio residences.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs w-fit"
        >
          {showForm ? "Cancel Invoice" : "+ Create Utility Bill"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              RECORD STATEMENT
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">New Utility Bill</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Utility Classification</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none">
                <option value="ELECTRICITY">Electricity</option>
                <option value="GAS">Gas</option>
                <option value="WATER">Water</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Billing Period (YYYY-MM)</label>
              <input value={form.period} onChange={e => setForm(f => ({ ...f, period: e.target.value }))} placeholder="2026-03" required className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Total Bill Amount (৳)</label>
              <input type="number" value={form.totalAmount || ""} onChange={e => setForm(f => ({ ...f, totalAmount: Number(e.target.value) }))} placeholder="Amount" required className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Cost Allocation Mode</label>
              <select value={form.splitMode} onChange={e => setForm(f => ({ ...f, splitMode: e.target.value }))} className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none">
                <option value="EQUAL">Equal Split</option>
                <option value="CUSTOM">Custom Allocation</option>
              </select>
            </div>
          </div>
          <button type="submit" disabled={saving} className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs">
            {saving ? "Recording…" : "Save Utility Bill"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />)}</div>
      ) : bills.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No utility bills recorded yet. Create a bill to split among tenants.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map(b => (
            <div key={b.id} className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">{b.type} — {b.period}</span>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${b.status === "PAID" ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]" : "border-[#F5C2B8] bg-[#FDF2F0] text-[#C2361C]"}`}>
                    {b.status}
                  </span>
                </div>
                <p className="text-xs text-[#586058] mt-1">Amount: <span className="font-semibold text-[#191C19]">৳{b.totalAmount.toLocaleString()}</span> · Allocation: {b.splitMode}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleToggleStatus(b.id, b.status)}
                  className={`cursor-pointer rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all shadow-2xs ${
                    b.status === "PAID"
                      ? "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058] hover:border-[#191C19]"
                      : "border-[#191C19] bg-[#191C19] text-[#FAF8F5] hover:bg-black"
                  }`}
                >
                  {b.status === "PAID" ? "Mark Unpaid" : "Mark Paid"}
                </button>
                <button
                  onClick={() => handleDeleteBill(b.id)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#C2361C] hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all flex items-center gap-1 shadow-2xs"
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
