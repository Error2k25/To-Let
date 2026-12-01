"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface DisputeItem {
  id: string;
  utilityBillId: string;
  reason: string;
  status: string;
  resolution?: string | null;
  correctedAmount?: number | null;
  createdAt: string;
}

interface UtilityBill {
  id: string;
  type: string;
  period: string;
  totalAmount: number;
}

export default function TenantDisputes() {
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [bills, setBills] = useState<UtilityBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    utilityBillId: "",
    reason: "",
  });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [disputesRes, billsRes] = await Promise.all([
        apiRequest<{ items: DisputeItem[] }>("/disputes").catch(() => ({ items: [] })),
        apiRequest<{ items: UtilityBill[] }>("/utilities").catch(() => ({ items: [] })),
      ]);
      setDisputes(disputesRes.items ?? []);
      setBills(billsRes.items ?? []);
      if (billsRes.items?.length && !form.utilityBillId) {
        setForm((f) => ({ ...f, utilityBillId: billsRes.items[0].id }));
      }
    } catch {
      setDisputes([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.reason.trim()) {
      alert("Please provide a reason for the dispute.");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/disputes", {
        method: "POST",
        body: JSON.stringify({
          utilityBillId: form.utilityBillId,
          tenantId: "current",
          reason: form.reason,
        }),
      });
      setShowForm(false);
      setForm((f) => ({ ...f, reason: "" }));
      load();
    } catch (err: any) {
      alert(err.message || "Failed to submit dispute");
    } finally {
      setSaving(false);
    }
  }

  const statusBadgeStyle: Record<string, string> = {
    APPROVED: "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]",
    OPEN: "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]",
    REJECTED: "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]",
  };

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            ACCOUNT RECONCILIATION
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Billing Disputes & Claims
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Report inaccurate utility meters or fee calculations for management audit.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs self-start sm:self-auto"
        >
          {showForm ? "Cancel Claim" : "+ File Dispute"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4 max-w-xl"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              STATEMENT REVISION
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Report Inaccurate Statement</h2>
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Select Disputed Bill</label>
            {bills.length > 0 ? (
              <select
                value={form.utilityBillId}
                onChange={(e) => setForm((f) => ({ ...f, utilityBillId: e.target.value }))}
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              >
                {bills.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.type} — {b.period} (৳{b.totalAmount.toLocaleString()})
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={form.utilityBillId}
                onChange={(e) => setForm((f) => ({ ...f, utilityBillId: e.target.value }))}
                placeholder="Utility Bill ID"
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            )}
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Dispute Reason & Clarification</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              placeholder="Explain why this bill calculation is inaccurate (e.g. meter reading was recorded incorrectly, was away for 2 weeks)..."
              rows={4}
              required
              className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
          >
            {saving ? "Submitting…" : "Submit Claim for Audit"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No bill disputes submitted. If a utility calculation appears incorrect, file a dispute.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs transition-all hover:border-[#191C19]/30"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">Dispute #{d.id.slice(0, 8)}</span>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    statusBadgeStyle[d.status] ?? "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]"
                  }`}
                >
                  {d.status}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">{d.reason}</p>
              {d.resolution && (
                <div className="mt-3.5 p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8] text-xs space-y-1">
                  <p className="font-semibold text-[#191C19]">Management Audit Resolution:</p>
                  <p className="text-[#586058] leading-relaxed">{d.resolution}</p>
                  {d.correctedAmount != null && (
                    <p className="font-semibold text-[#4E6051] pt-1">
                      Adjusted Statement Amount: ৳{d.correctedAmount.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
              <p className="text-[11px] text-[#889088] mt-3 font-medium">Filed: {new Date(d.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
