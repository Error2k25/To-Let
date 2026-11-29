"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  isApproved: boolean;
  ownerId: string;
}

export default function AdminBuildings() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: Building[] }>("/admin/buildings");
      setBuildings(res.items ?? []);
    } catch { setBuildings([]); }
    setLoading(false);
  }

  async function handleStatus(id: string, status: "approved" | "rejected") {
    try {
      await apiRequest(`/admin/buildings/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      load();
    } catch (err: any) { alert(err.message); }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Buildings Approval</h1>
      </div>

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-[22px]" />)}</div>
      ) : buildings.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No buildings registered yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {buildings.map(b => (
            <div key={b.id} className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg">{b.name}</h3>
                <p className="text-sm text-muted">{b.address}, {b.city}</p>
                <span className={`inline-block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${b.isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {b.isApproved ? "Approved" : "Pending approval"}
                </span>
              </div>
              <div className="flex gap-2">
                {!b.isApproved && (
                  <button onClick={() => handleStatus(b.id, "approved")} className="text-xs font-semibold rounded-full bg-accent text-ink px-4 py-2 hover:bg-ink hover:text-board">
                    Approve
                  </button>
                )}
                {b.isApproved && (
                  <button onClick={() => handleStatus(b.id, "rejected")} className="text-xs font-semibold rounded-full border-2 border-ink px-4 py-2 hover:bg-ink hover:text-board">
                    Revoke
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
