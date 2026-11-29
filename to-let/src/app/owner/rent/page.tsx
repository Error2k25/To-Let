"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { ReceiptModal, type ReceiptData } from "@/components/ReceiptModal";
import { Receipt, Plus, X, Trash2 } from "lucide-react";

interface RentRecord {
  id: string;
  unitId: string;
  tenantId: string;
  month: string;
  amount: number;
  paidAmount: number;
  status: string;
  dueDate?: string | null;
  paidAt?: string | null;
  unitNumber?: string | null;
  tenantName?: string | null;
}

interface Unit {
  id: string;
  unitNumber: string;
  rentAmount: number;
}

export default function OwnerRent() {
  const [records, setRecords] = useState<RentRecord[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    unitId: "",
    month: "",
    amount: 0,
    dueDate: "",
  });

  useEffect(() => {
    setForm((f) => ({ ...f, month: new Date().toISOString().slice(0, 7) }));
    load();
    loadUnits();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: RentRecord[] }>("/rent");
      setRecords(res.items ?? []);
    } catch {
      setRecords([]);
    }
    setLoading(false);
  }

  async function loadUnits() {
    try {
      const res = await apiRequest<{ items: Unit[] }>("/units");
      const fetchedUnits = res.items ?? [];
      setUnits(fetchedUnits);
      if (fetchedUnits.length > 0) {
        setForm((prev) => ({
          ...prev,
          unitId: prev.unitId || fetchedUnits[0].id,
          amount: prev.amount || fetchedUnits[0].rentAmount || 10000,
        }));
      } else {
        setForm((prev) => ({
          ...prev,
          unitId: prev.unitId || "Unit 1A",
          amount: prev.amount || 10000,
        }));
      }
    } catch {
      setUnits([]);
    }
  }

  async function handleUnitChange(selectedUnitId: string) {
    const selected = units.find((u) => u.id === selectedUnitId);
    setForm((prev) => ({
      ...prev,
      unitId: selectedUnitId,
      amount: selected ? selected.rentAmount : prev.amount,
    }));
  }

  async function handleGenerateRent(e: React.FormEvent) {
    e.preventDefault();
    if (!form.unitId || !form.unitId.trim()) {
      alert("Please select or enter a unit number or ID");
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/rent", {
        method: "POST",
        body: JSON.stringify({
          unitId: form.unitId.trim(),
          month: form.month,
          amount: Number(form.amount),
          dueDate: form.dueDate || undefined,
        }),
      });
      setShowGenerateModal(false);
      await load();
      await loadUnits();
    } catch (err: any) {
      alert(err.message || "Failed to generate rent record");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, newStatus: string) {
    try {
      await apiRequest(`/rent/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: newStatus }),
      });
      load();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDeleteRent(id: string) {
    if (!confirm("Are you sure you want to delete this rent bill?")) return;
    try {
      await apiRequest(`/rent/${id}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete rent record");
    }
  }

  const statusColor: Record<string, string> = {
    PAID: "bg-green-100 text-green-800",
    PARTIAL: "bg-yellow-100 text-yellow-800",
    UNPAID: "bg-red-100 text-red-800",
  };

  return (
    <section>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Rent Management</h1>
          <p className="text-muted text-sm mt-1">
            Track rent collections, monthly dues, and view digital tenant receipts.
          </p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="size-4" /> Generate Rent Bill
        </button>
      </div>

      {showGenerateModal && (
        <div className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-line">
            <h2 className="text-lg font-bold">Generate Monthly Rent Bill</h2>
            <button
              onClick={() => setShowGenerateModal(false)}
              className="p-1 hover:bg-surface rounded-full transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
          <form onSubmit={handleGenerateRent} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Unit</label>
                {units.length > 0 ? (
                  <select
                    value={form.unitId}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm font-medium"
                  >
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>
                        Unit {u.unitNumber} (৳{u.rentAmount.toLocaleString()})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div>
                    <input
                      value={form.unitId}
                      onChange={(e) => setForm((f) => ({ ...f, unitId: e.target.value }))}
                      placeholder="e.g. Unit 1A or Flat 101"
                      required
                      className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm font-medium"
                    />
                    <p className="text-[11px] text-muted mt-1">
                      Enter a unit number to auto-provision it, or{" "}
                      <a href="/owner/buildings" className="text-accent underline font-medium">
                        create in Buildings
                      </a>
                      .
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Billing Month</label>
                <input
                  type="month"
                  value={form.month}
                  onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Amount (৳)</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
                  required
                  min={1}
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowGenerateModal(false)}
                className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-accent text-ink px-6 py-2 text-sm font-semibold hover:bg-ink hover:text-board disabled:opacity-50"
              >
                {submitting ? "Generating..." : "Generate Bill"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-20 rounded-[22px]" />)}</div>
      ) : records.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No rent records generated yet. Records are generated when tenancies are active.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map(r => (
            <div key={r.id} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">Month: {r.month}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor[r.status] ?? "bg-surface text-ink"}`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">
                  Unit: <span className="font-semibold text-ink">{r.unitNumber || `Unit (${r.unitId.slice(0, 6)})`}</span>
                  {r.tenantName && <span> · Tenant: <span className="font-medium text-ink">{r.tenantName}</span></span>}
                  {" · "}
                  Amount: ৳{r.amount.toLocaleString()} · Paid: ৳{(r.paidAmount || 0).toLocaleString()}
                </p>
                {r.dueDate && <p className="text-xs text-muted">Due: {new Date(r.dueDate).toLocaleDateString()}</p>}
              </div>
              <div className="flex items-center gap-2">
                {r.status === "PAID" ? (
                  <button
                    onClick={() =>
                      setActiveReceipt({
                        receiptNumber: `REC-${r.id.slice(-6).toUpperCase()}`,
                        date: r.paidAt || new Date().toISOString(),
                        tenantName: r.tenantName || `Tenant (${r.tenantId.slice(0, 8)})`,
                        unitNumber: r.unitNumber || `Unit (${r.unitId.slice(0, 6)})`,
                        amount: r.amount,
                        method: "VERIFIED",
                        purpose: "Monthly Rent",
                        period: r.month,
                      })
                    }
                    className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
                  >
                    <Receipt className="size-3.5" /> Receipt
                  </button>
                ) : (
                  <button onClick={() => handleStatusChange(r.id, "PAID")} className="text-xs font-semibold rounded-full border-2 border-ink px-3 py-1.5 hover:bg-ink hover:text-board">
                    Mark Paid
                  </button>
                )}
                <button
                  onClick={() => handleDeleteRent(r.id)}
                  className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold text-accent-deep hover:bg-accent-deep hover:text-board transition-colors flex items-center gap-1"
                  title="Delete Rent Bill"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ReceiptModal receipt={activeReceipt} onClose={() => setActiveReceipt(null)} />
    </section>
  );
}
