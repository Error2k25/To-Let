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
  images?: string[];
  youtubeUrl?: string | null;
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
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            PORTFOLIO PORTAL
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Curated Real Estate Assets
          </h1>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs w-fit"
        >
          {showForm ? "Cancel Registration" : "+ Register Building"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              NEW RESIDENCE RECORD
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Register New Building</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Building name" required className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 text-sm bg-[#FAF8F5] text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none" />
            <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} placeholder="City (e.g. Dhaka)" required className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 text-sm bg-[#FAF8F5] text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none" />
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Full Address" required className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 text-sm bg-[#FAF8F5] text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none sm:col-span-2" />
            <input value={form.contactPhone} onChange={e => setForm(f => ({ ...f, contactPhone: e.target.value }))} placeholder="Contact phone (optional)" className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 text-sm bg-[#FAF8F5] text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none" />
          </div>
          <button type="submit" disabled={saving} className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-3 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs">
            {saving ? "Registering…" : "Save Building Record"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">{[1,2,3].map(i => <div key={i} className="h-24 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />)}</div>
      ) : buildings.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No buildings in portfolio yet. Click &quot;+ Register Building&quot; to initialize your property records.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {buildings.map(b => {
            const buildingUnits = units.filter(u => u.buildingId === b.id);
            const occupied = buildingUnits.filter(u => u.status === "OCCUPIED").length;
            const vacant = buildingUnits.filter(u => u.status !== "OCCUPIED").length;
            const isSelected = selectedBuildingId === b.id;

            return (
              <div key={b.id} className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E1D8] pb-5">
                  <div>
                    <div className="flex items-center gap-3">
                      <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">{b.name}</h2>
                      <span className={`inline-block text-[10px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${b.isApproved ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]" : "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"}`}>
                        {b.isApproved ? "Approved Residence" : "Pending Audit Review"}
                      </span>
                    </div>
                    <p className="text-xs text-[#586058] mt-1">{b.address}, {b.city}</p>
                    {(b.images?.length ?? 0) > 0 && (
                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {b.images!.map((img, idx) => (
                          <img key={idx} src={img} alt={`Photo ${idx + 1}`} className="rounded-xl aspect-[4/3] object-cover border border-[#E6E1D8]" />
                        ))}
                      </div>
                    )}
                    {b.youtubeUrl && (
                      <div className="mt-3 rounded-xl overflow-hidden border border-[#E6E1D8] bg-[#FAF8F5] aspect-[16/9]">
                        <iframe
                          src={`https://www.youtube.com/embed/${new URL(b.youtubeUrl).searchParams.get("v") || b.youtubeUrl.split("/").pop()}`}
                          title="Property tour"
                          className="w-full h-full border-0"
                          allowFullScreen
                        />
                      </div>
                    )}
                    <div className="flex gap-4 text-xs font-semibold mt-2.5 text-[#889088]">
                      <span>Total Units: {buildingUnits.length}</span>
                      <span className="text-[#4E6051]">Occupied: {occupied}</span>
                      <span className="text-[#A46944]">Vacant: {vacant}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => startEditBuilding(b)}
                      className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#191C19] hover:border-[#191C19] transition-all flex items-center gap-1.5 shadow-2xs"
                    >
                      <Edit2 className="size-3" /> Edit
                    </button>
                    <button
                      onClick={() => setSelectedBuildingId(isSelected ? null : b.id)}
                      className="cursor-pointer rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
                    >
                      {isSelected ? "Hide Units" : "Manage Units"}
                    </button>
                    <button
                      onClick={() => handleDelete(b.id)}
                      className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#C2361C] hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all flex items-center gap-1.5 shadow-2xs"
                    >
                      <Trash2 className="size-3" /> Delete
                    </button>
                  </div>
                </div>

                {isSelected && (
                  <div className="pt-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-normal text-[#191C19]">Apartment Units & Residences</h3>
                      <button
                        onClick={() => setShowUnitForm(!showUnitForm)}
                        className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs"
                      >
                        {showUnitForm ? "Cancel" : "+ Add Unit"}
                      </button>
                    </div>

                    {showUnitForm && (
                      <form onSubmit={handleAddUnit} className="p-5 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8] space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Unit Number</label>
                            <input
                              value={unitForm.unitNumber}
                              onChange={e => setUnitForm(f => ({ ...f, unitNumber: e.target.value }))}
                              placeholder="e.g. 4B, Room 102"
                              required
                              className="w-full rounded-lg border border-[#E6E1D8] px-3 py-2 bg-white text-[#191C19] focus:border-[#191C19] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Category</label>
                            <select
                              value={unitForm.category}
                              onChange={e => setUnitForm(f => ({ ...f, category: e.target.value }))}
                              className="w-full rounded-lg border border-[#E6E1D8] px-3 py-2 bg-white text-[#191C19] focus:border-[#191C19] focus:outline-none"
                            >
                              <option value="APARTMENT">Apartment</option>
                              <option value="STUDIO">Studio</option>
                              <option value="PENTHOUSE">Penthouse</option>
                              <option value="HOUSE">House</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Monthly Rent (৳)</label>
                            <input
                              type="number"
                              value={unitForm.rentAmount || ""}
                              onChange={e => setUnitForm(f => ({ ...f, rentAmount: Number(e.target.value) }))}
                              required
                              className="w-full rounded-lg border border-[#E6E1D8] px-3 py-2 bg-white text-[#191C19] focus:border-[#191C19] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Square Feet</label>
                            <input
                              type="number"
                              value={unitForm.sqft || ""}
                              onChange={e => setUnitForm(f => ({ ...f, sqft: Number(e.target.value) }))}
                              placeholder="e.g. 1400"
                              className="w-full rounded-lg border border-[#E6E1D8] px-3 py-2 bg-white text-[#191C19] focus:border-[#191C19] focus:outline-none"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          disabled={savingUnit}
                          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
                        >
                          {savingUnit ? "Saving…" : "Save Unit Record"}
                        </button>
                      </form>
                    )}

                    {buildingUnits.length === 0 ? (
                      <p className="text-xs text-[#586058]">No units registered yet for this building. Click &quot;+ Add Unit&quot; to configure residences.</p>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {buildingUnits.map(u => (
                          <div key={u.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E6E1D8] flex items-center justify-between gap-3 text-xs">
                            <div>
                              <p className="font-semibold text-sm text-[#191C19]">Unit {u.unitNumber}</p>
                              <p className="text-[11px] text-[#586058] mt-0.5">{u.category} · {u.sqft ? `${u.sqft} sqft · ` : ""}৳{u.rentAmount.toLocaleString()}/mo</p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleToggleUnitStatus(u.id, u.status)}
                                className={`cursor-pointer px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase transition-all border ${
                                  u.status === "OCCUPIED"
                                    ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                                    : "border-[#E6E1D8] bg-white text-[#586058]"
                                }`}
                              >
                                {u.status}
                              </button>
                              <button
                                onClick={() => startEditUnit(u)}
                                className="cursor-pointer p-1.5 rounded-full border border-[#E6E1D8] hover:bg-white text-[#586058] hover:text-[#191C19] transition-all"
                                title="Edit Unit"
                              >
                                <Edit2 className="size-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteUnit(u.id)}
                                className="cursor-pointer p-1.5 rounded-full border border-[#E6E1D8] hover:bg-[#FDF2F0] text-[#C2361C] transition-all"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 border border-[#E6E1D8] shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E1D8] pb-3">
              <h2 className="font-display text-xl font-normal text-[#191C19]">Edit Building Asset</h2>
              <button onClick={() => setEditingBuilding(null)} className="cursor-pointer p-1.5 rounded-full hover:bg-[#FAF8F5] text-[#586058]">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditBuildingSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Building Name</label>
                <input
                  value={editBuildingForm.name}
                  onChange={(e) => setEditBuildingForm((f) => ({ ...f, name: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">City</label>
                  <input
                    value={editBuildingForm.city}
                    onChange={(e) => setEditBuildingForm((f) => ({ ...f, city: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Contact Phone</label>
                  <input
                    value={editBuildingForm.contactPhone}
                    onChange={(e) => setEditBuildingForm((f) => ({ ...f, contactPhone: e.target.value }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Address</label>
                <input
                  value={editBuildingForm.address}
                  onChange={(e) => setEditBuildingForm((f) => ({ ...f, address: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingBuilding(null)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingBuilding}
                  className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
                >
                  {updatingBuilding ? "Saving…" : "Update Asset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Unit Modal */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 border border-[#E6E1D8] shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E1D8] pb-3">
              <h2 className="font-display text-xl font-normal text-[#191C19]">Edit Unit Details</h2>
              <button onClick={() => setEditingUnit(null)} className="cursor-pointer p-1.5 rounded-full hover:bg-[#FAF8F5] text-[#586058]">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditUnitSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Unit Number</label>
                  <input
                    value={editUnitForm.unitNumber}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, unitNumber: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Category</label>
                  <select
                    value={editUnitForm.category}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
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
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Monthly Rent (৳)</label>
                  <input
                    type="number"
                    value={editUnitForm.rentAmount}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, rentAmount: Number(e.target.value) }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Square Feet</label>
                  <input
                    type="number"
                    value={editUnitForm.sqft}
                    onChange={(e) => setEditUnitForm((f) => ({ ...f, sqft: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Status</label>
                <select
                  value={editUnitForm.status}
                  onChange={(e) => setEditUnitForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                >
                  <option value="VACANT">VACANT</option>
                  <option value="OCCUPIED">OCCUPIED</option>
                  <option value="MAINTENANCE">MAINTENANCE</option>
                </select>
              </div>
              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUnit(null)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingUnit}
                  className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
                >
                  {updatingUnit ? "Saving…" : "Update Unit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}