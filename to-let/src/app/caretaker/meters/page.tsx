"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface MeterRecord {
  id: string;
  unitId: string;
  type: string;
  reading: number;
  date: string;
  unit?: { unitNumber: string; building?: { name: string } };
}

interface Unit {
  id: string;
  unitNumber: string;
  buildingId: string;
}

export default function CaretakerMeters() {
  const [readings, setReadings] = useState<MeterRecord[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    unitId: "",
    type: "ELECTRICITY",
    reading: 0,
    date: "",
  });

  useEffect(() => {
    setForm((f) => ({ ...f, date: new Date().toISOString().slice(0, 10) }));
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [metersRes, unitsRes] = await Promise.all([
        apiRequest<{ items: MeterRecord[] }>("/caretaker/meters").catch(() => ({ items: [] })),
        apiRequest<{ items: Unit[] }>("/units").catch(() => ({ items: [] })),
      ]);
      setReadings(metersRes.items ?? []);
      setUnits(unitsRes.items ?? []);
      if (unitsRes.items?.length && !form.unitId) {
        setForm((f) => ({ ...f, unitId: unitsRes.items[0].id }));
      }
    } catch {
      setReadings([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.unitId) {
      alert("Please select or specify a unit");
      return;
    }
    setSaving(true);
    try {
      await apiRequest("/caretaker/meters", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setShowForm(false);
      setForm((f) => ({ ...f, reading: 0 }));
      load();
    } catch (err: any) {
      alert(err.message || "Failed to record meter reading");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Meter Readings</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          {showForm ? "Cancel" : "+ Record Reading"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4"
        >
          <h2 className="text-xl font-bold">New Meter Reading</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Unit</label>
              {units.length > 0 ? (
                <select
                  value={form.unitId}
                  onChange={(e) => setForm((f) => ({ ...f, unitId: e.target.value }))}
                  className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      Unit {u.unitNumber}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={form.unitId}
                  onChange={(e) => setForm((f) => ({ ...f, unitId: e.target.value }))}
                  placeholder="Unit ID (e.g. sample-unit-1)"
                  required
                  className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
                />
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Utility Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              >
                <option value="ELECTRICITY">Electricity (kWh)</option>
                <option value="GAS">Gas (Units / m³)</option>
                <option value="WATER">Water (Liters / Units)</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Current Reading</label>
              <input
                type="number"
                step="0.01"
                value={form.reading || ""}
                onChange={(e) => setForm((f) => ({ ...f, reading: Number(e.target.value) }))}
                placeholder="Reading value"
                required
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
          >
            {saving ? "Saving…" : "Save Meter Reading"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 rounded-[22px]" />
          ))}
        </div>
      ) : readings.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No meter readings recorded yet. Click "+ Record Reading" to add one.</p>
        </div>
      ) : (
        <div className="rounded-[22px] bg-board p-4 sm:p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-line">
                <th className="py-3 text-sm text-muted">Unit</th>
                <th className="py-3 text-sm text-muted">Utility Type</th>
                <th className="py-3 text-sm text-muted">Reading</th>
                <th className="py-3 text-sm text-muted">Recorded Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {readings.map((r) => (
                <tr key={r.id} className="hover:bg-surface transition-colors">
                  <td className="py-3 font-semibold text-ink">
                    {r.unit?.unitNumber ? `Unit ${r.unit.unitNumber}` : r.unitId}
                    {r.unit?.building?.name && (
                      <span className="block text-xs text-muted">{r.unit.building.name}</span>
                    )}
                  </td>
                  <td className="py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold bg-accent/20 text-accent-deep">
                      {r.type}
                    </span>
                  </td>
                  <td className="py-3 font-mono font-bold text-ink">{r.reading}</td>
                  <td className="py-3 text-sm text-muted">{new Date(r.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
