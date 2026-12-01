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

  const statusBadgeStyle: Record<string, string> = {
    PAID: "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]",
    PARTIAL: "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]",
    UNPAID: "border-[#F5C2B8] bg-[#FDF2F0] text-[#C2361C]",
  };

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            TREASURY & INVOICING
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Rent Ledger & Invoicing
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Track rent collections, monthly dues, and view digital tenant receipts.
          </p>
        </div>
        <button
          onClick={() => setShowGenerateModal(true)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="size-3.5" /> Generate Rent Bill
        </button>
      </div>

      {showGenerateModal && (
        <div className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
          <div className="flex items-center justify-between mb-5 pb-3 border-b border-[#E6E1D8]">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
                DISPATCH INVOICE
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Generate Monthly Rent Bill</h2>
            </div>
            <button
              onClick={() => setShowGenerateModal(false)}
              className="cursor-pointer p-1.5 hover:bg-[#FAF8F5] rounded-full text-[#586058] transition-colors"
            >
              <X className="size-5" />
            </button>
          </div>
          <form onSubmit={handleGenerateRent} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Residence Unit</label>
                {units.length > 0 ? (
                  <select
                    value={form.unitId}
                    onChange={(e) => handleUnitChange(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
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
                      className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                    />
                    <p className="text-[11px] text-[#889088] mt-1">
                      Enter a unit number to auto-provision, or{" "}
                      <a href="/owner/buildings" className="text-[#191C19] underline font-medium">
                        create in Buildings
                      </a>
                      .
                    </p>
                  </div>
                )}
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Billing Month</label>
                <input
                  type="month"
                  value={form.month}
                  onChange={(e) => setForm((f) => ({ ...f, month: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Amount (৳)</label>
                <input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
                  required
                  min={1}
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Due Date (Optional)</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((f) => ({ ...f, dueDate: e.target.value }))}
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setShowGenerateModal(false)}
                className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
              >
                {submitting ? "Generating…" : "Generate Bill"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />)}</div>
      ) : records.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No rent records generated yet. Records are generated when tenancies are active.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {records.map(r => (
            <div key={r.id} className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">Month: {r.month}</span>
                  <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeStyle[r.status] ?? "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058]"}`}>
                    {r.status}
                  </span>
                </div>
                <p className="text-xs text-[#586058] mt-1">
                  Unit: <span className="font-semibold text-[#191C19]">{r.unitNumber || `Unit (${r.unitId.slice(0, 6)})`}</span>
                  {r.tenantName && <span> · Tenant: <span className="font-medium text-[#191C19]">{r.tenantName}</span></span>}
                  {" · "}
                  Amount: <span className="font-semibold text-[#191C19]">৳{r.amount.toLocaleString()}</span> · Paid: <span className="font-medium text-[#4E6051]">৳{(r.paidAmount || 0).toLocaleString()}</span>
                </p>
                {r.dueDate && <p className="text-[11px] text-[#889088] mt-1">Due Date: {new Date(r.dueDate).toLocaleDateString()}</p>}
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
                    className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#191C19] hover:border-[#191C19] transition-all flex items-center gap-1.5 shadow-2xs"
                  >
                    <Receipt className="size-3.5" /> View Receipt
                  </button>
                ) : (
                  <button
                    onClick={() => handleStatusChange(r.id, "PAID")}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wider rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-1.5 hover:bg-black transition-all shadow-2xs"
                  >
                    Mark Paid
                  </button>
                )}
                <button
                  onClick={() => handleDeleteRent(r.id)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#C2361C] hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all flex items-center gap-1 shadow-2xs"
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
