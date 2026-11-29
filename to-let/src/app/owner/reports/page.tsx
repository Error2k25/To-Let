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
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Finances & Reports</h1>
          <p className="text-muted text-sm mt-1">Track monthly rent collections, utility revenues, and operational expenses.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedBuilding}
            onChange={(e) => setSelectedBuilding(e.target.value)}
            className="rounded-xl border-2 border-ink px-4 py-2 text-sm bg-board font-semibold"
          >
            <option value="">All Buildings</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
          <button
            onClick={() => setShowAddExpense(!showAddExpense)}
            className="rounded-full bg-accent text-ink px-4 py-2 text-sm font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
          >
            <PlusCircle className="size-4" /> {showAddExpense ? "Cancel" : "Add Expense"}
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
          >
            <Printer className="size-4" /> Print / PDF
          </button>
        </div>
      </div>

      {showAddExpense && (
        <form onSubmit={handleAddExpense} className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="font-bold text-lg text-ink">Record Building / Operational Expense</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Building</label>
              <select
                value={form.buildingId}
                onChange={(e) => setForm((f) => ({ ...f, buildingId: e.target.value }))}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              >
                <option value="">Select Building</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              >
                <option value="MAINTENANCE">Maintenance</option>
                <option value="UTILITY">Utility</option>
                <option value="TAX">Tax & Municipal</option>
                <option value="INSURANCE">Insurance</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Amount (৳)</label>
              <input
                type="number"
                value={form.amount || ""}
                onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
                placeholder="Amount"
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Description / Memo</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="e.g. Water motor rewinding, lift maintenance..."
              className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent text-ink px-6 py-2.5 font-bold hover:bg-ink hover:text-board transition-colors disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Expense"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-28 rounded-[22px]" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] bg-board">
              <div className="flex items-center justify-between text-muted text-sm font-semibold">
                <span>Rent Collections</span>
                <TrendingUp className="size-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-ink">৳{(summary?.totalRentCollected ?? 0).toLocaleString()}</p>
              <p className="text-xs text-muted mt-1">Outstanding: ৳{(summary?.outstandingRent ?? 0).toLocaleString()}</p>
            </div>

            <div className="rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] bg-board">
              <div className="flex items-center justify-between text-muted text-sm font-semibold">
                <span>Utility Collections</span>
                <TrendingUp className="size-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-2xl font-black text-ink">৳{(summary?.totalUtilitiesCollected ?? 0).toLocaleString()}</p>
              <p className="text-xs text-muted mt-1">Unpaid: ৳{(summary?.outstandingUtilities ?? 0).toLocaleString()}</p>
            </div>

            <div className="rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] bg-board">
              <div className="flex items-center justify-between text-muted text-sm font-semibold">
                <span>Total Expenses</span>
                <TrendingDown className="size-4 text-accent-deep" />
              </div>
              <p className="mt-2 text-2xl font-black text-accent-deep">৳{(summary?.totalExpenses ?? 0).toLocaleString()}</p>
              <p className="text-xs text-muted mt-1">Direct & Maintenance</p>
            </div>

            <div className="rounded-[22px] p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] bg-accent/20">
              <div className="flex items-center justify-between text-muted text-sm font-semibold">
                <span>Net Monthly Income</span>
                <DollarSign className="size-4 text-ink" />
              </div>
              <p className="mt-2 text-2xl font-black text-ink">৳{(summary?.netIncome ?? 0).toLocaleString()}</p>
              <p className="text-xs font-semibold text-emerald-800 mt-1">Collections - Expenses</p>
            </div>
          </div>

          {/* Expenses Table */}
          <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
            <h2 className="text-xl font-bold mb-4">Recent Operational Expenses</h2>
            {expenses.length === 0 ? (
              <p className="text-muted text-sm">No expenses recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b-2 border-line text-xs uppercase text-muted">
                    <tr>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4 text-right">Amount (৳)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-bg/50">
                        <td className="py-3 px-4 text-muted">{new Date(e.date).toLocaleDateString()}</td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-xs px-2.5 py-1 rounded-full bg-surface border border-line">
                            {e.category}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-medium text-ink">{e.description || "—"}</td>
                        <td className="py-3 px-4 text-right font-bold text-accent-deep">৳{e.amount.toLocaleString()}</td>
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
