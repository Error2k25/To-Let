"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";
import { Edit2, Trash2, Plus, X } from "lucide-react";

interface Tenant {
  id: string;
  name: string;
  phone: string;
  nid?: string | null;
  emergencyContact?: string | null;
  deposit: number;
  advanceRent: number;
  moveInDate?: string | null;
  createdAt: string;
}

export default function OwnerTenants() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    nid: "",
    emergencyContact: "",
    deposit: 0,
    advanceRent: 0,
  });
  const [saving, setSaving] = useState(false);

  // Edit Tenant state
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    nid: "",
    emergencyContact: "",
    deposit: 0,
    advanceRent: 0,
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: Tenant[] }>("/tenants");
      setTenants(res.items ?? []);
    } catch {
      setTenants([]);
    }
    setLoading(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/tenants", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          nid: form.nid || undefined,
          emergencyContact: form.emergencyContact || undefined,
          deposit: Number(form.deposit) || 0,
          advanceRent: Number(form.advanceRent) || 0,
        }),
      });
      setForm({ name: "", phone: "", nid: "", emergencyContact: "", deposit: 0, advanceRent: 0 });
      setShowForm(false);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to create tenant");
    }
    setSaving(false);
  }

  function startEdit(t: Tenant) {
    setEditingTenant(t);
    setEditForm({
      name: t.name,
      phone: t.phone,
      nid: t.nid || "",
      emergencyContact: t.emergencyContact || "",
      deposit: t.deposit || 0,
      advanceRent: t.advanceRent || 0,
    });
  }

  async function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTenant) return;
    setUpdating(true);
    try {
      await apiRequest(`/tenants/${editingTenant.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editForm.name,
          phone: editForm.phone,
          nid: editForm.nid || undefined,
          emergencyContact: editForm.emergencyContact || undefined,
          deposit: Number(editForm.deposit) || 0,
          advanceRent: Number(editForm.advanceRent) || 0,
        }),
      });
      setEditingTenant(null);
      load();
    } catch (err: any) {
      alert(err.message || "Failed to update tenant");
    }
    setUpdating(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to remove this tenant?")) return;
    try {
      await apiRequest(`/tenants/${id}`, { method: "DELETE" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to delete tenant");
    }
  }

  return (
    <section>
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            PORTFOLIO RESIDENTS
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Resident Directory
          </h1>
          <p className="text-[#586058] text-xs sm:text-sm mt-1">
            Manage your registered tenants, contact records, and tenancy information.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="size-3.5" /> {showForm ? "Cancel Registration" : "+ Register Tenant"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              NEW RESIDENT PROFILE
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Register New Tenant</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Full name"
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Mobile Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Phone (01XXXXXXXXX)"
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">NID Number (Optional)</label>
              <input
                value={form.nid}
                onChange={(e) => setForm((f) => ({ ...f, nid: e.target.value }))}
                placeholder="National ID"
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Emergency Contact (Optional)</label>
              <input
                value={form.emergencyContact}
                onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                placeholder="Contact phone"
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Security Deposit (৳)</label>
              <input
                type="number"
                value={form.deposit || ""}
                onChange={(e) => setForm((f) => ({ ...f, deposit: Number(e.target.value) }))}
                placeholder="Security deposit (৳)"
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Advance Rent (৳)</label>
              <input
                type="number"
                value={form.advanceRent || ""}
                onChange={(e) => setForm((f) => ({ ...f, advanceRent: Number(e.target.value) }))}
                placeholder="Advance rent (৳)"
                className="w-full rounded-xl border border-[#E6E1D8] px-4 py-3 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
            >
              {saving ? "Registering…" : "Save Resident"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : tenants.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No tenants registered yet. Add a tenant to assign them to residential suites.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tenants.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-[#191C19]/30"
            >
              <div>
                <h3 className="font-display text-lg sm:text-xl font-normal text-[#191C19]">{t.name}</h3>
                <p className="text-xs text-[#586058] mt-1">
                  Phone: {t.phone} {t.nid ? `· NID: ${t.nid}` : ""}{" "}
                  {t.emergencyContact ? `· Emergency: ${t.emergencyContact}` : ""}
                </p>
                <p className="text-[11px] text-[#889088] mt-1 font-medium">
                  Deposit: ৳{t.deposit.toLocaleString()} · Advance: ৳{t.advanceRent.toLocaleString()} · Registered:{" "}
                  {new Date(t.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => startEdit(t)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#191C19] hover:border-[#191C19] transition-all flex items-center gap-1.5 shadow-2xs"
                  title="Edit Tenant"
                >
                  <Edit2 className="size-3" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#C2361C] hover:border-[#F5C2B8] hover:bg-[#FDF2F0] transition-all flex items-center gap-1.5 shadow-2xs"
                  title="Delete Tenant"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Tenant Modal */}
      {editingTenant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 sm:p-8 border border-[#E6E1D8] shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6E1D8] pb-3">
              <h2 className="font-display text-xl font-normal text-[#191C19]">Edit Resident Record</h2>
              <button
                onClick={() => setEditingTenant(null)}
                className="cursor-pointer p-1.5 rounded-full hover:bg-[#FAF8F5] text-[#586058] transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Full Name</label>
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Mobile Phone</label>
                  <input
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">NID Number</label>
                  <input
                    value={editForm.nid}
                    onChange={(e) => setEditForm((f) => ({ ...f, nid: e.target.value }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Emergency Contact</label>
                  <input
                    value={editForm.emergencyContact}
                    onChange={(e) => setEditForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Security Deposit (৳)</label>
                  <input
                    type="number"
                    value={editForm.deposit}
                    onChange={(e) => setEditForm((f) => ({ ...f, deposit: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Advance Rent (৳)</label>
                  <input
                    type="number"
                    value={editForm.advanceRent}
                    onChange={(e) => setEditForm((f) => ({ ...f, advanceRent: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="cursor-pointer rounded-full border border-[#E6E1D8] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-[#586058] hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
                >
                  {updating ? "Saving…" : "Update Resident"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}