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

  const statusBadgeStyle: Record<string, string> = {
    RESOLVED: "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]",
    IN_PROGRESS: "border-[#191C19]/30 bg-[#191C19]/5 text-[#191C19]",
    REJECTED: "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]",
    OPEN: "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]",
  };

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FACILITIES DISPATCH
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Maintenance Requests
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Submit repair requests and track maintenance resolution for your residential suite.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs self-start sm:self-auto"
        >
          {showForm ? "Cancel Request" : "+ New Request"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4 max-w-xl"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              ISSUE INTAKE
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Submit Maintenance Ticket</h2>
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Issue Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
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
            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Problem Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe the issue in detail (e.g. Master bathroom faucet dripping since yesterday)..."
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
            {saving ? "Submitting…" : "Submit Request Ticket"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No maintenance requests submitted yet. Click &quot;+ New Request&quot; to report a problem.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs transition-all hover:border-[#191C19]/30"
            >
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-display text-lg sm:text-xl font-normal text-[#191C19]">{m.category}</span>
                <span
                  className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    statusBadgeStyle[m.status] ?? "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]"
                  }`}
                >
                  {m.status}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">{m.description}</p>
              <div className="flex items-center gap-4 text-[11px] text-[#889088] mt-3">
                <span>Submitted: {new Date(m.createdAt).toLocaleDateString()}</span>
                {m.resolvedAt && (
                  <span className="text-[#4E6051] font-semibold">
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
