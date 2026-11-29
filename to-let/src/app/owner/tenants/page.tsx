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
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Tenants</h1>
          <p className="text-muted text-sm mt-1">
            Manage your registered tenants, contact records, and tenancy information.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-full bg-accent text-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="size-4" /> {showForm ? "Cancel" : "+ Add Tenant"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4"
        >
          <h2 className="text-lg font-bold">Register New Tenant</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Full Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Full name"
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Mobile Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="Phone (01XXXXXXXXX)"
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">NID Number (Optional)</label>
              <input
                value={form.nid}
                onChange={(e) => setForm((f) => ({ ...f, nid: e.target.value }))}
                placeholder="National ID"
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Emergency Contact (Optional)</label>
              <input
                value={form.emergencyContact}
                onChange={(e) => setForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                placeholder="Contact phone"
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Security Deposit (৳)</label>
              <input
                type="number"
                value={form.deposit || ""}
                onChange={(e) => setForm((f) => ({ ...f, deposit: Number(e.target.value) }))}
                placeholder="Security deposit (৳)"
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Advance Rent (৳)</label>
              <input
                type="number"
                value={form.advanceRent || ""}
                onChange={(e) => setForm((f) => ({ ...f, advanceRent: Number(e.target.value) }))}
                placeholder="Advance rent (৳)"
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-accent text-ink px-6 py-2 text-sm font-semibold hover:bg-ink hover:text-board disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Tenant"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-20 rounded-[22px]" />
          ))}
        </div>
      ) : tenants.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No tenants registered yet. Add a tenant to assign them to units.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tenants.map((t) => (
            <div
              key={t.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <h3 className="font-bold text-lg text-ink">{t.name}</h3>
                <p className="text-sm text-muted">
                  Phone: {t.phone} {t.nid ? `· NID: ${t.nid}` : ""}{" "}
                  {t.emergencyContact ? `· Emergency: ${t.emergencyContact}` : ""}
                </p>
                <p className="text-xs text-muted mt-1">
                  Deposit: ৳{t.deposit.toLocaleString()} · Advance: ৳{t.advanceRent.toLocaleString()} · Added:{" "}
                  {new Date(t.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => startEdit(t)}
                  className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5"
                  title="Edit Tenant"
                >
                  <Edit2 className="size-3" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(t.id)}
                  className="rounded-full border-2 border-ink px-3 py-1.5 text-xs font-semibold text-accent-deep hover:bg-accent-deep hover:text-board transition-colors flex items-center gap-1.5"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-[22px] bg-board p-6 border-2 border-ink shadow-[6px_6px_0_var(--ink)] space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-lg font-bold">Edit Tenant</h2>
              <button
                onClick={() => setEditingTenant(null)}
                className="p-1 rounded-full hover:bg-surface transition-colors"
              >
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Full Name</label>
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Mobile Phone</label>
                  <input
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">NID Number</label>
                  <input
                    value={editForm.nid}
                    onChange={(e) => setEditForm((f) => ({ ...f, nid: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Emergency Contact</label>
                  <input
                    value={editForm.emergencyContact}
                    onChange={(e) => setEditForm((f) => ({ ...f, emergencyContact: e.target.value }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Security Deposit (৳)</label>
                  <input
                    type="number"
                    value={editForm.deposit}
                    onChange={(e) => setEditForm((f) => ({ ...f, deposit: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted block mb-1">Advance Rent (৳)</label>
                  <input
                    type="number"
                    value={editForm.advanceRent}
                    onChange={(e) => setEditForm((f) => ({ ...f, advanceRent: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-line px-3 py-2 bg-bg text-sm"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTenant(null)}
                  className="rounded-full border border-line px-4 py-2 text-xs font-semibold hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="rounded-full bg-accent text-ink px-5 py-2 text-xs font-bold hover:bg-ink hover:text-board disabled:opacity-50"
                >
                  {updating ? "Saving..." : "Update Tenant"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}