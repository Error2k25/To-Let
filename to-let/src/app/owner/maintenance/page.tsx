"use client";

import { useEffect, useState } from "react";
import { Wrench, CheckCircle2, Clock } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface MaintenanceTicket {
  id: string;
  unitId: string;
  tenantId: string;
  category: string;
  description: string;
  status: string; // OPEN, IN_PROGRESS, RESOLVED, REJECTED
  assignedTo: string | null;
  expense: number;
  createdAt: string;
  resolvedAt: string | null;
}

export default function OwnerMaintenance() {
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [expenseForm, setExpenseForm] = useState<{ id: string; expense: number } | null>(null);

  useEffect(() => {
    loadTickets();
  }, []);

  async function loadTickets() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: MaintenanceTicket[] }>("/maintenance?limit=50");
      setTickets(res.items || []);
    } catch {
      setTickets([]);
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    setUpdatingId(id);
    try {
      await apiRequest(`/maintenance/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      await loadTickets();
    } catch (err: any) {
      alert(err.message || "Failed to update maintenance status");
    }
    setUpdatingId(null);
  }

  async function saveExpense(e: React.FormEvent) {
    e.preventDefault();
    if (!expenseForm) return;
    try {
      await apiRequest(`/maintenance/${expenseForm.id}`, {
        method: "PUT",
        body: JSON.stringify({ expense: expenseForm.expense, status: "RESOLVED" }),
      });
      setExpenseForm(null);
      await loadTickets();
    } catch (err: any) {
      alert(err.message || "Failed to record repair expense");
    }
  }

  const filtered = tickets.filter(
    (t) => filterStatus === "ALL" || t.status === filterStatus
  );

  return (
    <section>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Maintenance & Repairs</h1>
          <p className="text-muted text-sm mt-1">
            Review tenant repair tickets, track work progress, and record repair expenses.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-xl border-2 border-ink px-4 py-2 text-sm bg-board font-semibold"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RESOLVED">Resolved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {expenseForm && (
        <form onSubmit={saveExpense} className="mb-6 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h3 className="font-bold text-base text-ink">Record Maintenance Expense & Mark Resolved</h3>
          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Repair Cost / Expense (৳)</label>
            <input
              type="number"
              value={expenseForm.expense || ""}
              onChange={(e) => setExpenseForm({ ...expenseForm, expense: Number(e.target.value) })}
              placeholder="e.g. 1500"
              required
              className="w-full max-w-xs rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-full bg-accent text-ink px-5 py-2 text-sm font-bold hover:bg-ink hover:text-board transition-colors"
            >
              Save & Resolve
            </button>
            <button
              type="button"
              onClick={() => setExpenseForm(null)}
              className="rounded-full border-2 border-ink px-4 py-2 text-sm font-semibold hover:bg-bg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-28 rounded-[22px]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[22px] bg-board p-8 border-2 border-ink shadow-[4px_4px_0_var(--ink)] text-center">
          <Wrench className="size-10 text-muted mx-auto mb-2 opacity-50" />
          <p className="text-muted font-medium">No maintenance requests found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="font-bold text-base text-ink">{t.category}</span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-100 text-emerald-800"
                        : t.status === "IN_PROGRESS"
                        ? "bg-blue-100 text-blue-800"
                        : t.status === "REJECTED"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-xs text-muted">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-ink font-medium mt-1">{t.description}</p>
                {t.expense > 0 && (
                  <p className="text-xs font-bold text-accent-deep mt-1">
                    Recorded Expense: ৳{t.expense.toLocaleString()}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {t.status === "OPEN" && (
                  <>
                    <button
                      disabled={updatingId === t.id}
                      onClick={() => updateStatus(t.id, "IN_PROGRESS")}
                      className="rounded-full border-2 border-ink bg-board text-ink px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1"
                    >
                      <Clock className="size-3.5" /> Start Work
                    </button>
                    <button
                      disabled={updatingId === t.id}
                      onClick={() => updateStatus(t.id, "REJECTED")}
                      className="rounded-full border-2 border-red-300 text-red-700 px-3 py-1.5 text-xs font-semibold hover:bg-red-50 transition-colors"
                    >
                      Reject
                    </button>
                  </>
                )}

                {t.status === "IN_PROGRESS" && (
                  <button
                    onClick={() => setExpenseForm({ id: t.id, expense: 0 })}
                    className="rounded-full bg-accent text-ink px-4 py-1.5 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1"
                  >
                    <CheckCircle2 className="size-3.5" /> Resolve & Add Cost
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
