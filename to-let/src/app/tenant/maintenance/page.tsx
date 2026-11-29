"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface MaintenanceReq {
  id: string;
  unitId: string;
  category: string;
  description: string;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
}

export default function TenantMaintenance() {
  const [requests, setRequests] = useState<MaintenanceReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    unitId: "sample-unit-1",
    category: "PLUMBING",
    description: "",
  });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: MaintenanceReq[] }>("/maintenance");
      setRequests(res.items ?? []);
    } catch {
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.description.trim()) {
      alert("Please describe the maintenance issue.");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/maintenance", {
        method: "POST",
        body: JSON.stringify({
          unitId: form.unitId,
          tenantId: "current",
          category: form.category,
          description: form.description,
        }),
      });
      setShowForm(false);
      setForm((f) => ({ ...f, description: "" }));
      load();
    } catch (err: any) {
      alert(err.message || "Failed to submit maintenance request");
    } finally {
      setSaving(false);
    }
  }

  const statusColor: Record<string, string> = {
    OPEN: "bg-red-100 text-red-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    RESOLVED: "bg-green-100 text-green-800",
    REJECTED: "bg-surface text-muted",
  };

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Maintenance Requests</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          {showForm ? "Cancel" : "+ New Request"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4 max-w-xl"
        >
          <h2 className="text-xl font-bold">Submit Maintenance Request</h2>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Issue Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
            >
              <option value="PLUMBING">Plumbing (Leakage, Tap, Toilet)</option>
              <option value="ELECTRICAL">Electrical (Wiring, Switch, Light)</option>
              <option value="STRUCTURAL">Structural (Wall, Door, Window)</option>
              <option value="CLEANING">Cleaning & Waste Disposal</option>
              <option value="SECURITY">Security & Access</option>
              <option value="OTHER">Other Issues</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-semibold text-muted block mb-1">Problem Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the issue in detail (e.g. Master bathroom faucet dripping since yesterday)..."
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
            {saving ? "Submitting…" : "Submit Request"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No maintenance requests submitted yet. Click "+ New Request" to report a problem.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((m) => (
            <div
              key={m.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)]"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-bold text-lg">{m.category}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    statusColor[m.status] ?? "bg-surface text-ink"
                  }`}
                >
                  {m.status}
                </span>
              </div>
              <p className="text-sm text-ink">{m.description}</p>
              <div className="flex items-center gap-4 text-xs text-muted mt-3">
                <span>Submitted: {new Date(m.createdAt).toLocaleDateString()}</span>
                {m.resolvedAt && (
                  <span className="text-green-700 font-semibold">
                    Resolved: {new Date(m.resolvedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
