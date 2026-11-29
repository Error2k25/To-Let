"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  roleId: string;
  role?: string;
  isActive: boolean;
  isVerified: boolean;
  createdAt: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    role: "TENANT",
  });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest<{ items: User[] }>("/admin/users");
      setUsers(res.items ?? []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddUser(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setShowAddForm(false);
      setForm({ firstName: "", lastName: "", email: "", phone: "", password: "", role: "TENANT" });
      load();
    } catch (err: any) {
      alert(err.message || "Failed to create user");
    } finally {
      setSaving(false);
    }
  }

  async function toggleUserStatus(user: User) {
    setUpdatingId(user.id);
    try {
      const res = await apiRequest<User>(`/admin/users/${user.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ isActive: !user.isActive }),
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, isActive: res.isActive } : u))
      );
    } catch (err: any) {
      alert(err.message || "Failed to update user status");
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = users.filter(
    (u) =>
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search)
  );

  return (
    <section>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Platform Users</h1>
        <div className="flex items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="rounded-full border-2 border-ink px-4 py-2 text-sm bg-board min-w-[220px]"
          />
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="rounded-full bg-accent text-ink px-5 py-2 text-sm font-semibold hover:bg-ink hover:text-board transition-colors shrink-0"
          >
            {showAddForm ? "Cancel" : "+ Add User"}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddUser}
          className="mb-8 rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4 max-w-2xl"
        >
          <h2 className="text-xl font-bold">Register User Account</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">First Name</label>
              <input
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Last Name</label>
              <input
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                required
                placeholder="+8801700000000"
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                minLength={6}
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted block mb-1">Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full rounded-xl border border-line px-3 py-2 bg-bg"
              >
                <option value="TENANT">Tenant</option>
                <option value="LANDLORD">Building Owner / Landlord</option>
                <option value="CARETAKER">Caretaker</option>
                <option value="ADMIN">Platform Admin</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent text-ink px-6 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board disabled:opacity-50"
          >
            {saving ? "Creating…" : "Create User"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-16 rounded-[22px]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)]">
          <p className="text-muted">No users match your criteria.</p>
        </div>
      ) : (
        <div className="rounded-[22px] bg-board p-4 sm:p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-line">
                <th className="py-3 text-sm text-muted">Name</th>
                <th className="py-3 text-sm text-muted">Email</th>
                <th className="py-3 text-sm text-muted">Role</th>
                <th className="py-3 text-sm text-muted">Phone</th>
                <th className="py-3 text-sm text-muted">Registered</th>
                <th className="py-3 text-sm text-muted">Status</th>
                <th className="py-3 text-sm text-muted text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filtered.map((u) => {
                const roleName = (u.role || u.roleId || "USER").toUpperCase();
                return (
                  <tr key={u.id} className="hover:bg-surface transition-colors">
                    <td className="py-3 font-semibold text-ink">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="py-3 text-ink text-sm">{u.email}</td>
                    <td className="py-3 text-sm">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          roleName === "ADMIN"
                            ? "bg-purple-100 text-purple-800"
                            : roleName === "LANDLORD"
                            ? "bg-blue-100 text-blue-800"
                            : roleName === "CARETAKER"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-teal-100 text-teal-800"
                        }`}
                      >
                        {roleName}
                      </span>
                    </td>
                    <td className="py-3 text-muted text-sm">{u.phone}</td>
                    <td className="py-3 text-xs text-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleUserStatus(u)}
                        disabled={updatingId === u.id}
                        className={`px-3 py-1 text-xs font-semibold rounded-full border transition-colors ${
                          u.isActive
                            ? "border-red-500 text-red-600 hover:bg-red-50"
                            : "border-green-600 text-green-700 hover:bg-green-50"
                        } disabled:opacity-50`}
                      >
                        {updatingId === u.id
                          ? "Updating..."
                          : u.isActive
                          ? "Deactivate"
                          : "Activate"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
