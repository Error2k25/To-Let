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

  const statusColor: Record<string, string> = {
    OPEN: "bg-yellow-100 text-yellow-800",
    APPROVED: "bg-green-100 text-green-800",
    REJECTED: "bg-surface text-muted",
  };

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Bill Disputes</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          {showForm ? "Cancel" : "+ File Dispute"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4 max-w-xl"
        >
          <h2 className="text-xl font-bold">Report Inaccurate Bill</h2>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Select Disputed Bill</label>
            {bills.length > 0 ? (
              <select
                value={form.utilityBillId}
                onChange={(e) => setForm((f) => ({ ...f, utilityBillId: e.target.value }))}
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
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
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Dispute Reason & Details</label>
            <textarea
              value={form.reason}
              onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
              placeholder="Explain why this bill calculation is inaccurate (e.g. meter reading was recorded incorrectly, was away for 2 weeks)..."
              rows={4}
              required
              className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
          >
            {saving ? "Submitting…" : "Submit Dispute"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No bill disputes submitted. If a utility calculation appears incorrect, file a dispute.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)]"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-bold text-lg">Dispute #{d.id.slice(0, 8)}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    statusColor[d.status] ?? "bg-surface text-ink"
                  }`}
                >
                  {d.status}
                </span>
              </div>
              <p className="text-sm text-ink">{d.reason}</p>
              {d.resolution && (
                <div className="mt-3 p-3 rounded-xl bg-bg border border-line text-sm">
                  <p className="font-semibold text-accent-deep">Owner/Admin Resolution:</p>
                  <p className="text-muted mt-0.5">{d.resolution}</p>
                  {d.correctedAmount != null && (
                    <p className="font-bold text-ink mt-1">
                      Corrected Amount: ৳{d.correctedAmount.toLocaleString()}
                    </p>
                  )}
                </div>
              )}
              <p className="text-xs text-muted mt-3">Filed on: {new Date(d.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
