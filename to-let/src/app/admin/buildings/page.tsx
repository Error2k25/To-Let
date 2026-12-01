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
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            PORTFOLIO GOVERNANCE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Building Verification & Audits
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : buildings.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No architectural buildings registered for auditing yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {buildings.map(b => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div>
                <h3 className="font-display text-xl font-normal text-[#191C19]">{b.name}</h3>
                <p className="mt-1 text-xs text-[#586058]">{b.address}, {b.city}</p>
                <div className="mt-2.5">
                  <span
                    className={`inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${
                      b.isApproved
                        ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                        : "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"
                    }`}
                  >
                    {b.isApproved ? "Approved Residence" : "Pending Audit Review"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                {!b.isApproved && (
                  <button
                    onClick={() => handleStatus(b.id, "approved")}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wider rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 hover:bg-black transition-all shadow-2xs"
                  >
                    Approve Building
                  </button>
                )}
                {b.isApproved && (
                  <button
                    onClick={() => handleStatus(b.id, "rejected")}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wider rounded-full border border-[#E6E1D8] text-[#C2361C] px-5 py-2.5 hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all shadow-2xs"
                  >
                    Revoke Approval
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
