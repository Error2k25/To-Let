"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface MaintenanceReq {
  id: string;
  unitId: string;
  tenantId: string;
  category: string;
  description: string;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
  expense: number;
}

export default function CaretakerMaintenance() {
  const [requests, setRequests] = useState<MaintenanceReq[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: MaintenanceReq[] }>("/maintenance");
      setRequests(res.items ?? []);
    } catch { setRequests([]); }
    setLoading(false);
  }

  async function updateStatus(id: string, status: string) {
    try {
      await apiRequest(`/maintenance/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      load();
    } catch (err: any) { alert(err.message); }
  }

  const statusColor: Record<string, string> = {
    OPEN: "bg-red-100 text-red-800",
    IN_PROGRESS: "bg-yellow-100 text-yellow-800",
    RESOLVED: "bg-green-100 text-green-800",
    REJECTED: "bg-surface text-ink",
  };

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Maintenance Requests</h1>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-[22px]" />)}</div>
      ) : requests.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No maintenance requests assigned to you.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map(m => (
            <div key={m.id} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
              <div className="flex items-center justify-between gap-4 mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg">{m.category}</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor[m.status] ?? "bg-surface text-ink"}`}>
                    {m.status}
                  </span>
                </div>
                <div className="flex gap-2">
                  {m.status === "OPEN" && (
                    <button onClick={() => updateStatus(m.id, "IN_PROGRESS")} className="text-xs font-semibold rounded-full border-2 border-ink px-3 py-1.5 hover:bg-ink hover:text-board">
                      Start Work
                    </button>
                  )}
                  {m.status === "IN_PROGRESS" && (
                    <button onClick={() => updateStatus(m.id, "RESOLVED")} className="text-xs font-semibold rounded-full bg-accent text-ink px-3 py-1.5 hover:bg-ink hover:text-board">
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
              <p className="text-sm text-muted">{m.description}</p>
              <p className="text-xs text-muted mt-2">Reported: {new Date(m.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
