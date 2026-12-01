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
      <div className="mb-8 sm:mb-10 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            CONCIERGE & ARBITRATION
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Support & Inquiries
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No tenant disputes or concierge escalations open.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((d) => (
            <div
              key={d.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-lg font-normal text-[#191C19]">Inquiry #{d.id.slice(0, 8)}</span>
                  <span
                    className={`text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${
                      d.status === "OPEN"
                        ? "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"
                        : d.status === "APPROVED"
                        ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                        : "border-[#E6E1D8] bg-[#FAF8F5] text-[#889088]"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-[#191C19] mt-1.5 font-medium">Issue: {d.reason}</p>
                <p className="text-[11px] text-[#889088] mt-1">
                  Tenant ID: {d.tenantId} · Logged: {new Date(d.createdAt).toLocaleDateString()}
                </p>
                {d.resolution && (
                  <p className="text-xs font-semibold text-[#4E6051] mt-1">
                    Arbitration Note: {d.resolution}
                  </p>
                )}
              </div>
              {d.status === "OPEN" && (
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => handleResolve(d.id, "APPROVED")}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wider rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 hover:bg-black transition-all shadow-2xs"
                  >
                    Approve Request
                  </button>
                  <button
                    onClick={() => handleResolve(d.id, "REJECTED")}
                    className="cursor-pointer text-xs font-semibold uppercase tracking-wider rounded-full border border-[#E6E1D8] text-[#C2361C] px-5 py-2.5 hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all shadow-2xs"
                  >
                    Dismiss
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
