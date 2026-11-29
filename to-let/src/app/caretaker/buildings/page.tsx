"use client";

import { useEffect, useState } from "react";
import { Building2, MapPin } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  contactPhone: string | null;
  isApproved: boolean;
  floors?: any[];
  units?: any[];
}

interface Unit {
  id: string;
  buildingId: string;
  unitNumber: string;
  category: string;
  rentAmount: number;
  status: string; // VACANT, OCCUPIED, MAINTENANCE
  sqft: number;
}

export default function CaretakerBuildings() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [bRes, uRes] = await Promise.all([
          apiRequest<{ items: Building[] }>("/buildings"),
          apiRequest<{ items: Unit[] }>("/units"),
        ]);
        setBuildings(bRes.items || []);
        setUnits(uRes.items || []);
      } catch {
        setBuildings([]);
        setUnits([]);
      }
      setLoading(false);
    }
    load();
  }, []);

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Assigned Buildings</h1>
          <p className="text-muted text-sm mt-1">
            Overview of buildings, floors, and units under your caretaking management.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="skeleton h-32 rounded-[22px]" />
          ))}
        </div>
      ) : buildings.length === 0 ? (
        <div className="rounded-[22px] bg-board p-8 border-2 border-ink shadow-[4px_4px_0_var(--ink)] text-center">
          <Building2 className="size-10 text-muted mx-auto mb-2 opacity-50" />
          <p className="text-muted font-medium">No assigned buildings found.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {buildings.map((b) => {
            const bUnits = units.filter((u) => u.buildingId === b.id);
            const occupiedCount = bUnits.filter((u) => u.status === "OCCUPIED").length;
            const vacantCount = bUnits.filter((u) => u.status === "VACANT").length;

            return (
              <div
                key={b.id}
                className="rounded-[24px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-bold text-ink">{b.name}</h2>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        Active
                      </span>
                    </div>
                    <p className="text-sm text-muted mt-1 flex items-center gap-1.5">
                      <MapPin className="size-4 shrink-0" />
                      {b.address}, {b.city}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-sm font-semibold">
                    <span className="text-muted">Total Units: <strong className="text-ink">{bUnits.length}</strong></span>
                    <span className="text-emerald-700">Occupied: <strong>{occupiedCount}</strong></span>
                    <span className="text-accent-deep">Vacant: <strong>{vacantCount}</strong></span>
                  </div>
                </div>

                {/* Units List */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted mb-3">Units & Flats</h3>
                  {bUnits.length === 0 ? (
                    <p className="text-xs text-muted">No units registered for this building.</p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                      {bUnits.map((u) => (
                        <div
                          key={u.id}
                          className="rounded-xl border-2 border-line bg-bg p-3 flex flex-col justify-between"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-ink text-sm">Unit {u.unitNumber}</span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                u.status === "OCCUPIED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-accent/20 text-accent-deep"
                              }`}
                            >
                              {u.status}
                            </span>
                          </div>
                          <div className="mt-2 text-xs text-muted">
                            <p>{u.category} · {u.sqft} sqft</p>
                            <p className="font-bold text-ink mt-0.5">৳{u.rentAmount.toLocaleString()}/mo</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
