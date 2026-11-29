"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface DisputeItem {
  id: string;
  utilityBillId: string;
  tenantId: string;
  reason: string;
  status: string;
  resolution?: string | null;
  correctedAmount?: number | null;
  createdAt: string;
}

export default function AdminSupport() {
  const [disputes, setDisputes] = useState<DisputeItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<{ items: DisputeItem[] }>("/disputes")
      .then((res) => setDisputes(res.items ?? []))
      .catch(() => setDisputes([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleResolve(id: string, status: "APPROVED" | "REJECTED") {
    try {
      await apiRequest(`/disputes/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status, resolution: `Marked ${status} by admin.` }),
      });
      const res = await apiRequest<{ items: DisputeItem[] }>("/disputes");
      setDisputes(res.items ?? []);
    } catch (err: any) {
      alert(err.message || "Failed to update dispute status");
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Support & Disputes</h1>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No tenant disputes or support requests currently open.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">Dispute #{d.id.slice(0, 8)}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      d.status === "OPEN"
                        ? "bg-yellow-100 text-yellow-800"
                        : d.status === "APPROVED"
                        ? "bg-green-100 text-green-800"
                        : "bg-surface text-muted"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-sm text-ink mt-1">Reason: {d.reason}</p>
                <p className="text-xs text-muted mt-1">
                  Tenant: {d.tenantId} · Created: {new Date(d.createdAt).toLocaleDateString()}
                </p>
                {d.resolution && (
                  <p className="text-xs font-semibold text-accent-deep mt-1">
                    Resolution: {d.resolution}
                  </p>
                )}
              </div>
              {d.status === "OPEN" && (
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleResolve(d.id, "APPROVED")}
                    className="text-xs font-semibold rounded-full bg-accent text-ink px-4 py-2 hover:bg-ink hover:text-board transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleResolve(d.id, "REJECTED")}
                    className="text-xs font-semibold rounded-full border-2 border-ink px-4 py-2 hover:bg-ink hover:text-board transition-colors"
                  >
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
