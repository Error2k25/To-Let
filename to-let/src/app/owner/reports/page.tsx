"use client";

import { useEffect, useState } from "react";
import { Printer, TrendingUp, TrendingDown, DollarSign, PlusCircle } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface FinancialSummary {
  totalRentCollected: number;
  totalUtilitiesCollected: number;
  totalExpenses: number;
  netIncome: number;
  outstandingRent: number;
  outstandingUtilities: number;
  expenseBreakdownByCategory: Record<string, number>;
}

interface ExpenseItem {
  id: string;
  buildingId: string;
  category: string;
  amount: number;
  date: string;
  description: string | null;
}

interface Building {
  id: string;
  name: string;
}

export default function OwnerReports() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selectedBuilding, setSelectedBuilding] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    buildingId: "",
    category: "MAINTENANCE",
    amount: 0,
    date: "",
    description: "",
  });

  useEffect(() => {
    setForm((f) => ({ ...f, date: new Date().toISOString().slice(0, 10) }));
    loadData();
  }, [selectedBuilding]);

  async function loadData() {
    setLoading(true);
    try {
      const bRes = await apiRequest<{ items: Building[] }>("/buildings");
      setBuildings(bRes.items || []);

      const query = selectedBuilding ? `?buildingId=${selectedBuilding}` : "";
      const sumRes = await apiRequest<FinancialSummary>(`/expenses/summary${query}`);
      setSummary(sumRes);

      const expRes = await apiRequest<{ items: ExpenseItem[] }>(`/expenses${query}`);
      setExpenses(expRes.items || []);
    } catch {
      setSummary(null);
      setExpenses([]);
    }
    setLoading(false);
  }

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!form.buildingId && buildings.length > 0) {
      form.buildingId = buildings[0].id;
    }
    setSaving(true);
    try {
      await apiRequest("/expenses", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setShowAddExpense(false);
      setForm({
        buildingId: buildings[0]?.id || "",
        category: "MAINTENANCE",
        amount: 0,
        date: new Date().toISOString().slice(0, 10),
        description: "",
      });
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to record expense");
    }
    setSaving(false);
  }

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FINANCIAL INTELLIGENCE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Portfolio Financial Ledger
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">Track monthly rent collections, utility revenues, and operational expenses.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="rounded-full border border-[#E6E1D8] px-4 py-2 text-xs bg-white text-[#191C19] font-medium shadow-2xs focus:border-[#191C19] focus:outline-none"
          >
            <option value="">All Buildings</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAddExpense(!showAddExpense)}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs flex items-center gap-1.5"
          >
            <PlusCircle className="size-3.5" /> {showAddExpense ? "Cancel" : "Add Expense"}
          </button>
          <button
            onClick={() => window.print()}
            className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-4 py-2 text-xs font-semibold text-[#191C19] hover:border-[#191C19] transition-all flex items-center gap-1.5 shadow-2xs"
          >
            <Printer className="size-3.5" /> Print / PDF
          </button>
        </div>
      </div>

      {showAddExpense && (
        <form onSubmit={handleAddExpense} className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              RECORD EXPENDITURE
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Operational Expense Record</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Building Asset</label>
              <select
                value={form.buildingId}
                onChange={(e) => setForm((f) => ({ ...f, buildingId: e.target.value }))}
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              >
                <option value="">Select Building</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              >
                <option value="MAINTENANCE">Maintenance</option>
                <option value="UTILITY">Utility</option>
                <option value="TAX">Tax & Municipal</option>
                <option value="INSURANCE">Insurance</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Amount (৳)</label>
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
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="text-xs">
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Description / Memo</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g. Water motor rewinding, elevator maintenance..."
              className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all disabled:opacity-50 shadow-2xs"
          >
            {saving ? "Saving…" : "Save Expense Record"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-2xl p-6 border border-[#E6E1D8] bg-white shadow-2xs">
              <div className="flex items-center justify-between text-[#889088] text-[10px] font-semibold uppercase tracking-wider">
                <span>Rent Collections</span>
                <TrendingUp className="size-3.5 text-[#4E6051]" />
              </div>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#191C19]">৳{(summary?.totalRentCollected ?? 0).toLocaleString()}</p>
              <p className="text-xs text-[#889088] mt-1">Outstanding: ৳{(summary?.outstandingRent ?? 0).toLocaleString()}</p>
            </div>

            <div className="rounded-2xl p-6 border border-[#E6E1D8] bg-white shadow-2xs">
              <div className="flex items-center justify-between text-[#889088] text-[10px] font-semibold uppercase tracking-wider">
                <span>Utility Collections</span>
                <TrendingUp className="size-3.5 text-[#4E6051]" />
              </div>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#191C19]">৳{(summary?.totalUtilitiesCollected ?? 0).toLocaleString()}</p>
              <p className="text-xs text-[#889088] mt-1">Unpaid: ৳{(summary?.outstandingUtilities ?? 0).toLocaleString()}</p>
            </div>

            <div className="rounded-2xl p-6 border border-[#E6E1D8] bg-white shadow-2xs">
              <div className="flex items-center justify-between text-[#889088] text-[10px] font-semibold uppercase tracking-wider">
                <span>Total Expenses</span>
                <TrendingDown className="size-3.5 text-[#A46944]" />
              </div>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#A46944]">৳{(summary?.totalExpenses ?? 0).toLocaleString()}</p>
              <p className="text-xs text-[#889088] mt-1">Direct & Maintenance</p>
            </div>

            <div className="rounded-2xl p-6 border border-[#4E6051]/30 bg-[#4E6051]/5 shadow-2xs">
              <div className="flex items-center justify-between text-[#889088] text-[10px] font-semibold uppercase tracking-wider">
                <span>Net Monthly Income</span>
                <DollarSign className="size-3.5 text-[#4E6051]" />
              </div>
              <p className="mt-2 font-display text-2xl sm:text-3xl font-normal text-[#191C19]">৳{(summary?.netIncome ?? 0).toLocaleString()}</p>
              <p className="text-xs font-semibold text-[#4E6051] mt-1">Collections - Expenses</p>
            </div>
          </div>

          {/* Expenses Table */}
          <div className="rounded-2xl bg-white border border-[#E6E1D8] shadow-2xs overflow-hidden">
            <div className="p-6 border-b border-[#E6E1D8]">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
                LEDGER AUDIT
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Recent Operational Expenses</h2>
            </div>
            {expenses.length === 0 ? (
              <p className="text-[#586058] text-xs p-6">No operational expenses recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E6E1D8] bg-[#FAF8F5] text-[10px] uppercase font-semibold text-[#889088] tracking-wider">
                    <tr>
                      <th className="py-3 px-6">Date</th>
                      <th className="py-3 px-6">Category</th>
                      <th className="py-3 px-6">Description</th>
                      <th className="py-3 px-6 text-right">Amount (৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E1D8]">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-[#FAF8F5]/50 transition-colors">
                        <td className="py-3.5 px-6 text-[#586058]">{new Date(e.date).toLocaleDateString()}</td>
                        <td className="py-3.5 px-6">
                          <span className="font-semibold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-[#E6E1D8] text-[#586058]">
                            {e.category}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 font-medium text-[#191C19]">{e.description || "—"}</td>
                        <td className="py-3.5 px-6 text-right font-medium text-[#A46944]">৳{e.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
