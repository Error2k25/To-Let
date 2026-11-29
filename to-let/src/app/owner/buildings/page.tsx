"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Plus, X, Edit2, Trash2 } from "lucide-react";

interface Unit {
  id: string;
  floorId: string;
  buildingId: string;
  unitNumber: string;
  category: string;
  rentAmount: number;
  status: string;
  sqft: number;
}

interface Building {
  id: string;
  name: string;
  address: string;
  city: string;
  contactPhone?: string | null;
  isApproved: boolean;
  createdAt: string;
}

export default function OwnerBuildings() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", address: "", city: "", contactPhone: "" });
  const [saving, setSaving] = useState(false);

  // Edit Building
  const [editingBuilding, setEditingBuilding] = useState<Building | null>(null);
  const [editBuildingForm, setEditBuildingForm] = useState({ name: "", address: "", city: "", contactPhone: "" });
  const [updatingBuilding, setUpdatingBuilding] = useState(false);

  // Unit management
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const [showUnitForm, setShowUnitForm] = useState(false);
  const [unitForm, setUnitForm] = useState({
    unitNumber: "",
    category: "APARTMENT",
    rentAmount: 25000,
    sqft: 1200,
    status: "VACANT",
  });
  const [savingUnit, setSavingUnit] = useState(false);

  // Edit Unit
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [editUnitForm, setEditUnitForm] = useState({
    unitNumber: "",
    category: "APARTMENT",
    rentAmount: 25000,
    sqft: 1200,
    status: "VACANT",
  });
  const [updatingUnit, setUpdatingUnit] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [bRes, uRes] = await Promise.all([
        apiRequest<{ items: Building[] }>("/buildings"),
        apiRequest<{ items: Unit[] }>("/units").catch(() => ({ items: [] })),
      ]);
      setBuildings(bRes.items ?? []);
      setUnits(uRes.items ?? []);
    } catch {
      setBuildings([]);
      setUnits([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/buildings", { method: "POST", body: JSON.stringify(form) });
      setForm({ name: "", address: "", city: "", contactPhone: "" });
      setShowForm(false);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to create building");
    } finally {
      setSaving(false);
    }
  }

  function startEditBuilding(b: Building) {
    setEditingBuilding(b);
    setEditBuildingForm({
      name: b.name,
      address: b.address,
      city: b.city,
      contactPhone: b.contactPhone || "",
    });
  }

  async function handleEditBuildingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingBuilding) return;
    setUpdatingBuilding(true);
    try {
      await apiRequest(`/buildings/${editingBuilding.id}`, {
        method: "PUT",
        body: JSON.stringify(editBuildingForm),
      });
      setEditingBuilding(null);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update building");
    } finally {
      setUpdatingBuilding(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this building? Associated vacant units and records will also be removed.")) return;
    try {
      await apiRequest(`/buildings/${id}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete building");
    }
  }

  async function handleAddUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBuildingId) return;
    setSavingUnit(true);
    try {
      await apiRequest("/units", {
        method: "POST",
        body: JSON.stringify({
          buildingId: selectedBuildingId,
          ...unitForm,
        }),
      });
      setShowUnitForm(false);
      setUnitForm({ unitNumber: "", category: "APARTMENT", rentAmount: 25000, sqft: 1200, status: "VACANT" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to add unit");
    } finally {
      setSavingUnit(false);
    }
  }

  function startEditUnit(u: Unit) {
    setEditingUnit(u);
    setEditUnitForm({
      unitNumber: u.unitNumber,
      category: u.category,
      rentAmount: u.rentAmount,
      sqft: u.sqft,
      status: u.status,
    });
  }

  async function handleEditUnitSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingUnit) return;
    setUpdatingUnit(true);
    try {
      await apiRequest(`/units/${editingUnit.id}`, {
        method: "PUT",
        body: JSON.stringify(editUnitForm),
      });
      setEditingUnit(null);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update unit");
    } finally {
      setUpdatingUnit(false);
    }
  }

  async function handleDeleteUnit(unitId: string) {
    if (!confirm("Are you sure you want to delete this unit?")) return;
    try {
      await apiRequest(`/units/${unitId}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete unit");
    }
  }

  async function handleToggleUnitStatus(unitId: string, currentStatus: string) {
    const nextStatus = currentStatus === "VACANT" ? "OCCUPIED" : "VACANT";
    try {
      await apiRequest(`/units/${unitId}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update unit status");
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">My Buildings</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors"
        >
          {showForm ? "Cancel" : "+ Add Building"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="text-xl font-bold">Register New Building</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Building name" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="City (e.g. Dhaka)" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Full Address" required className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg sm:col-span-2" />
            <input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} placeholder="Contact phone (optional)" className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg" />
          </div>
          <button type="submit" disabled={saving} className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50">
            {saving ? "Saving…" : "Save Building"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="skeleton h-24 rounded-[22px]" />)}</div>
      ) : buildings.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No buildings yet. Add your first building to start managing units and tenants.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {buildings.map(b => {
            const buildingUnits = units.filter(u => u.buildingId === b.id);
            const occupied = buildingUnits.filter(u => u.status === "OCCUPIED").length;
            const vacant = buildingUnits.filter(u => u.status !== "OCCUPIED").length;
            const isSelected = selectedBuildingId === b.id;

            return (
              <div key={b.id} className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-bold text-xl text-ink">{b.name}</h2>
                      <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${b.isApproved ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                        {b.isApproved ? "Approved" : "Pending approval"}
                      </span>
                    </div>
                    <p className="text-sm text-muted mt-1">{b.address}, {b.city}</p>
                    <div className="flex gap-4 text-xs font-semibold mt-2 text-muted">
                      <span>Total Units: {buildingUnits.length}</span>
                      <span className="text-green-700">Occupied: {occupied}</span>
                      <span className="text-accent-deep">Vacant: {vacant}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEditBuilding(b)}
                      className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
                    >
                      <Edit2 className="size-3" /> Edit
                    </button>
                    <button
                      onClick={() => setSelectedBuildingId(isSelected ? null : b.id)}
                      className="rounded-full border-2 border-ink px-4 py-1.5 text-xs font-semibold hover:bg-ink hover:text-board transition-colors"
                    >
                      {isSelected ? "Hide Units" : "Manage Units"}
                    </button>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold text-accent-deep hover:bg-accent-deep hover:text-board transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="size-3" /> Delete
                    </button>
                  </div>
                </div>

                {isSelected && (
                  <div className="pt-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base">Apartment Units & Rooms</h3>
                      <button
                        onClick={() => setShowUnitForm(!showUnitForm)}
                        className="rounded-full bg-accent text-ink px-4 py-1.5 text-xs font-bold hover:bg-ink hover:text-board transition-colors"
                      >
                        {showUnitForm ? "Cancel" : "+ Add Unit"}
                      </button>
                    </div>

                    {showUnitForm && (
                      <form onSubmit={handleAddUnit} className="p-4 rounded-xl bg-bg border border-line space-y-3">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                          <div>
                            <label className="text-xs font-semibold text-muted block mb-1">Unit Number</label>
                            <input
                              value={unitForm.unitNumber}
                              onChange={e => setUnitForm(f => ({ ...f, unitNumber: e.target.value }))}
                              placeholder="e.g. 4B, Room 102"
                              required
                              className="w-full rounded-lg border border-line px-3 py-2 bg-board"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-muted block mb-1">Category</label>
                            <select
                              value={unitForm.category}
                              onChange={e => setUnitForm(f => ({ ...f, category: e.target.value }))}
                              className="w-full rounded-lg border border-line px-3 py-2 bg-board"
                            >
                              <option value="APARTMENT">Apartment</option>
                              <option value="STUDIO">Studio</option>
                              <option value="PENTHOUSE">Penthouse</option>
                              <option value="HOUSE">House</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-muted block mb-1">Monthly Rent (৳)</label>
                            <input
                              type="number"
                              value={unitForm.rentAmount || ""}
                              onChange={e => setUnitForm(f => ({ ...f, rentAmount: Number(e.target.value) }))}
                              required
                              className="w-full rounded-lg border border-line px-3 py-2 bg-board"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-muted block mb-1">Square Feet</label>
                            <input
                              type="number"
                              value={unitForm.sqft || ""}
                              onChange={e => setUnitForm(f => ({ ...f, sqft: Number(e.target.value) }))}
                              placeholder="e.g. 1400"
                              className="w-full rounded-lg border border-line px-3 py-2 bg-board"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={savingUnit}
                          className="rounded-full bg-accent text-ink px-4 py-2 text-xs font-bold hover:bg-ink hover:text-board disabled:opacity-50"
                        >
                          {savingUnit ? "Saving…" : "Save Unit"}
                        </button>
                      </form>
                    )}

                    {buildingUnits.length === 0 ? (
                      <p className="text-sm text-muted">No units created yet for this building. Click "+ Add Unit" to add floors and apartment units.</p>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {buildingUnits.map(u => (
                          <div key={u.id} className="p-3.5 rounded-xl bg-bg border border-line flex items-center justify-between gap-3 text-sm">
                            <div>
                              <p className="font-bold text-ink">Unit {u.unitNumber}</p>
                              <p className="text-xs text-muted">{u.category} · {u.sqft ? `${u.sqft} sqft · ` : ""}৳{u.rentAmount.toLocaleString()}/mo</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleToggleUnitStatus(u.id, u.status)}
                                className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                                  u.status === "OCCUPIED"
                                    ? "bg-green-100 text-green-800 hover:bg-green-200"
                                    : "bg-surface text-muted hover:bg-line"
                                }`}
                              >
                                {u.status}
                              </button>
                              <button
                                onClick={() => startEditUnit(u)}
                                className="p-1 rounded-full border border-line hover:bg-surface text-muted hover:text-ink transition-colors"
                                title="Edit Unit"
                              >
                                <Edit2 className="size-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteUnit(u.id)}
                                className="p-1 rounded-full border border-line hover:bg-red-50 text-accent-deep transition-colors"
                                title="Delete Unit"
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Building Modal */}
      {editingBuilding && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-[22px] bg-board p-6 border-2 border-ink shadow-[6px_6px_0_var(--ink)] space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold">Edit Building</h2>
              <button onClick={() => setEditingBuilding(null)} className="p-1 rounded-full hover:bg-surface">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditBuildingSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Building Name</label>
                <input
                  value={editBuildingForm.name}
                  onChange={(e) => setEditBuildingForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">City</label>
                  <input
                    value={editBuildingForm.city}
                    onChange={(e) => setEditBuildingForm((f) => ({ ...f, city: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Contact Phone</label>
                  <input
                    value={editBuildingForm.contactPhone}
                    onChange={(e) => setEditBuildingForm((f) => ({ ...f, contactPhone: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Address</label>
                <input
                  value={editBuildingForm.address}
                  onChange={(e) => setEditBuildingForm((f) => ({ ...f, address: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingBuilding(null)}
                  className="rounded-full border border-line px-4 py-2 text-xs font-semibold hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingBuilding}
                  className="rounded-full bg-accent text-ink px-5 py-2 text-xs font-bold hover:bg-ink hover:text-board disabled:opacity-50"
                >
                  {updatingBuilding ? "Saving..." : "Update Building"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Unit Modal */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-[22px] bg-board p-6 border-2 border-ink shadow-[6px_6px_0_var(--ink)] space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold">Edit Unit</h2>
              <button onClick={() => setEditingUnit(null)} className="p-1 rounded-full hover:bg-surface">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditUnitSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Unit Number</label>
                  <input
                    value={editUnitForm.unitNumber}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, unitNumber: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Category</label>
                  <select
                    value={editUnitForm.category}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  >
                    <option value="APARTMENT">Apartment</option>
                    <option value="STUDIO">Studio</option>
                    <option value="PENTHOUSE">Penthouse</option>
                    <option value="HOUSE">House</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Monthly Rent (৳)</label>
                  <input
                    type="number"
                    value={editUnitForm.rentAmount}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, rentAmount: Number(e.target.value) }))}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Square Feet</label>
                  <input
                    type="number"
                    value={editUnitForm.sqft}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, sqft: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-muted block mb-1">Status</label>
                <select
                  value={editUnitForm.status}
                  onChange={(e) => setEditUnitForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                >
                  <option value="VACANT">VACANT</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUnit(null)}
                  className="rounded-full border border-line px-4 py-2 text-xs font-semibold hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingUnit}
                  className="rounded-full bg-accent text-ink px-5 py-2 text-xs font-bold hover:bg-ink hover:text-board disabled:opacity-50"
                >
                  {updatingUnit ? "Saving..." : "Update Unit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}