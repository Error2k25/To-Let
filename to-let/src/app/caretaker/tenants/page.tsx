"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface Tenant {
  id: string;
  name: string;
  phone: string;
  nid?: string | null;
  emergencyContact?: string | null;
  moveInDate?: string | null;
  deposit: number;
  advanceRent: number;
}

export default function CaretakerTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    apiRequest<{ items: Tenant[] }>("/tenants")
      .then((res) => setTenants(res.items ?? []))
      .catch(() => setTenants([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tenants.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.phone.includes(search) ||
      (t.nid && t.nid.includes(search))
  );

  return (
    <section>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Tenant Directory</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, phone, or NID..."
          className="rounded-full border-2 border-ink px-4 py-2 text-sm bg-board min-w-[260px]"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 rounded-[22px]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">
            {search ? "No tenants match your search." : "No registered tenants found in the building."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-2"
            >
              <h2 className="font-bold text-lg text-ink">{t.name}</h2>
              <div className="text-sm space-y-1 text-muted">
                <p>
                  <span className="font-semibold text-ink">Phone:</span> {t.phone}
                </p>
                {t.nid && (
                  <p>
                    <span className="font-semibold text-ink">NID:</span> {t.nid}
                  </p>
                )}
                {t.emergencyContact && (
                  <p>
                    <span className="font-semibold text-ink">Emergency:</span> {t.emergencyContact}
                  </p>
                )}
                <p>
                  <span className="font-semibold text-ink">Deposit:</span> ৳{t.deposit.toLocaleString()}
                </p>
                {t.moveInDate && (
                  <p className="text-xs">
                    Moved in: {new Date(t.moveInDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
