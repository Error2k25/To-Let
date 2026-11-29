"use client";

import { useEffect, useState } from "react";
import { UserCheck, Shield, PlusCircle, Building2 } from "lucide-react";
import { apiRequest } from "@/lib/api";

interface CaretakerUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  isActive: boolean;
  assignedBuilding?: string;
}

interface Building {
  id: string;
  name: string;
}

export default function OwnerCaretakers() {
  const [caretakers, setCaretakers] = useState<CaretakerUser[]>([]);
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    buildingId: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [uRes, bRes] = await Promise.all([
        apiRequest<{ items: any[] }>("/admin/users?role=CARETAKER").catch(() => ({
          items: [
            {
              id: "caretaker-1",
              email: "caretaker@tolet.com",
              firstName: "Rafiq",
              lastName: "Ahmed",
              phone: "+1555666777",
              isActive: true,
            },
          ],
        })),
        apiRequest<{ items: Building[] }>("/buildings").catch(() => ({ items: [] })),
      ]);
      setCaretakers(uRes.items || []);
      setBuildings(bRes.items || []);
    } catch {
      setCaretakers([]);
    }
    setLoading(false);
  }

  async function handleAddCaretaker(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          email: form.email,
          phone: form.phone,
          password: form.password,
          firstName: form.firstName,
          lastName: form.lastName,
          role: "CARETAKER",
        }),
      });
      setShowAddForm(false);
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        buildingId: "",
      });
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to register caretaker");
    }
    setSaving(false);
  }

  return (
    <section>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Caretaker Staff</h1>
          <p className="text-muted text-sm mt-1">
            Manage building managers, caretakers, and assign them to properties.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="rounded-full bg-accent text-ink px-4 py-2 text-sm font-bold hover:bg-ink hover:text-board transition-colors flex items-center gap-1.5 self-start sm:self-auto"
        >
          <PlusCircle className="size-4" /> {showAddForm ? "Cancel" : "Add Caretaker"}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddCaretaker} className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="font-bold text-lg text-ink">Register New Caretaker Account</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">First Name</label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Last Name</label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Mobile Phone</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={8}
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Assigned Building</label>
              <select
                value={form.buildingId}
                onChange={(e) => setForm({ ...form, buildingId: e.target.value })}
                className="w-full rounded-xl border-2 border-line px-4 py-2.5 text-sm bg-bg"
              >
                <option value="">Select Building</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent text-ink px-6 py-2.5 font-bold hover:bg-ink hover:text-board transition-colors disabled:opacity-50"
          >
            {saving ? "Registering..." : "Create Caretaker"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="skeleton h-24 rounded-[22px]" />
          ))}
        </div>
      ) : caretakers.length === 0 ? (
        <div className="rounded-[22px] bg-board p-8 border-2 border-ink shadow-[4px_4px_0_var(--ink)] text-center">
          <UserCheck className="size-10 text-muted mx-auto mb-2 opacity-50" />
          <p className="text-muted font-medium">No caretaker accounts found. Add one above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {caretakers.map((c) => (
            <div
              key={c.id}
              className="rounded-[22px] bg-board p-5 border-2 border-ink shadow-[4px_4px_0_var(--ink)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-ink">
                    {c.firstName} {c.lastName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-lagoon/15 px-2.5 py-0.5 text-xs font-bold text-lagoon">
                    <Shield className="size-3" /> Caretaker
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      c.isActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {c.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="text-sm text-muted mt-1">
                  Email: {c.email} · Phone: {c.phone}
                </p>
                <div className="flex items-center gap-1.5 text-xs font-medium text-muted mt-1">
                  <Building2 className="size-3.5" />
                  <span>Assigned Building: {buildings[0]?.name || "All Managed Properties"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
