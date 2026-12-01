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

  const statusBadgeStyle: Record<string, string> = {
    RESOLVED: "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]",
    IN_PROGRESS: "border-[#191C19]/30 bg-[#191C19]/5 text-[#191C19]",
    REJECTED: "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]",
    OPEN: "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]",
  };

  const filtered = filterStatus === "ALL" ? tickets : tickets.filter((t) => t.status === filterStatus);

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FACILITIES ENGINEERING
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Maintenance & Repairs
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Review tenant repair tickets, track work progress, and record repair expenses.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-full border border-[#E6E1D8] px-4 py-2 text-xs bg-white text-[#191C19] font-medium shadow-2xs focus:border-[#191C19] focus:outline-none"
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
        <form onSubmit={saveExpense} className="mb-6 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              REPAIR LEDGER
            </span>
            <h3 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Record Maintenance Expense & Mark Resolved</h3>
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Repair Cost / Expense (৳)</label>
            <input
              type="number"
              value={expenseForm.expense || ""}
              onChange={(e) => setExpenseForm({ ...expenseForm, expense: Number(e.target.value) })}
              placeholder="e.g. 1500"
              required
              className="w-full max-w-xs rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 text-sm bg-[#FAF8F5] text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs"
            >
              Save & Resolve Ticket
            </button>
            <button
              type="button"
              onClick={() => setExpenseForm(null)}
              className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <Wrench className="size-8 text-[#889088] mx-auto mb-2 opacity-50" />
          <p className="text-sm text-[#586058]">No maintenance requests found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                  <span className="font-display text-lg font-normal text-[#191C19]">{t.category}</span>
                  <span
                    className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                      statusBadgeStyle[t.status] || "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]"
                    }`}
                  >
                    {t.status}
                  </span>
                  <span className="text-xs text-[#889088]">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#191C19] font-normal leading-relaxed">{t.description}</p>
                {t.expense > 0 && (
                  <p className="text-xs font-medium text-[#A46944] mt-1.5">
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
                      className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs flex items-center gap-1.5"
                    >
                      <Clock className="size-3" /> Start Work
                    </button>
                    <button
                      disabled={updatingId === t.id}
                      onClick={() => updateStatus(t.id, "REJECTED")}
                      className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white text-[#C2361C] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all shadow-2xs"
                    >
                      Reject
                    </button>
                  </>
                )}

                {t.status === "IN_PROGRESS" && (
                  <button
                    onClick={() => setExpenseForm({ id: t.id, expense: 0 })}
                    className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="size-3" /> Resolve & Add Cost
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
