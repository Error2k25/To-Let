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
      <div className="mb-8 sm:mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            USER GOVERNANCE
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Registered Personas
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone…"
            className="rounded-full border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-2 text-xs text-[#191C19] placeholder-[#889088] focus:border-[#191C19] focus:bg-white focus:outline-none min-w-[240px] shadow-2xs"
          />
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-5 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all shadow-2xs shrink-0"
          >
            {showAddForm ? "Cancel Registration" : "+ Register User"}
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddUser}
          className="mb-8 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-5 max-w-2xl"
        >
          <div>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              NEW PROFILE
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">
              Register User Account
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">First Name</label>
              <input
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Last Name</label>
              <input
                value={form.lastName}
                onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                required
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                required
                placeholder="+8801700000000"
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                required
                minLength={6}
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-[#889088] block mb-1.5">Platform Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
              >
                <option value="TENANT">Tenant / Resident</option>
                <option value="LANDLORD">Building Owner / Landlord</option>
                <option value="CARETAKER">Property Caretaker</option>
                <option value="ADMIN">Platform Executive Admin</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black transition-all disabled:opacity-50 shadow-2xs"
          >
            {saving ? "Registering…" : "Complete Registration"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 sm:p-12 text-center shadow-2xs">
          <p className="text-sm text-[#586058]">No users match your criteria.</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E6E1D8] bg-white shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E1D8] bg-[#FAF8F5]">
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Name</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Email</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Role</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Phone</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Registered</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088]">Status</th>
                  <th className="py-3 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#889088] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D8]">
                {filtered.map((u) => {
                  const roleName = (u.role || u.roleId || "USER").toUpperCase();
                  return (
                    <tr key={u.id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-xs text-[#191C19]">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#586058]">{u.email}</td>
                      <td className="py-3.5 px-4 text-xs">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border ${
                            roleName === "ADMIN"
                              ? "border-[#191C19]/20 bg-[#191C19]/5 text-[#191C19]"
                              : roleName === "LANDLORD"
                              ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                              : roleName === "CARETAKER"
                              ? "border-[#A46944]/30 bg-[#A46944]/10 text-[#A46944]"
                              : "border-[#E6E1D8] bg-[#FAF8F5] text-[#586058]"
                          }`}
                        >
                          {roleName}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#586058]">{u.phone}</td>
                      <td className="py-3.5 px-4 text-xs text-[#889088]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border ${
                            u.isActive
                              ? "border-[#4E6051]/30 bg-[#4E6051]/10 text-[#4E6051]"
                              : "border-[#C2361C]/30 bg-[#C2361C]/10 text-[#C2361C]"
                          }`}
                        >
                          {u.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => toggleUserStatus(u)}
                          disabled={updatingId === u.id}
                          className={`cursor-pointer px-3 py-1 text-xs font-semibold rounded-full border transition-all ${
                            u.isActive
                              ? "border-[#F5C2B8] text-[#C2361C] hover:bg-[#FDF2F0]"
                              : "border-[#4E6051]/40 text-[#4E6051] hover:bg-[#4E6051]/10"
                          } disabled:opacity-50`}
                        >
                          {updatingId === u.id
                            ? "Updating…"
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
        </div>
      )}
    </section>
  );
}
