"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function TenantProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState("");

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [changingPw, setChangingPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => {
    apiRequest<UserProfile>("/auth/me")
      .then((data) => {
        setProfile(data);
        setEditForm({
          firstName: data.firstName || "",
          lastName: data.lastName || "",
          phone: data.phone || "",
        });
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const updated = await apiRequest<UserProfile>("/users/profile", {
        method: "PUT",
        body: JSON.stringify(editForm),
      });
      setProfile((prev) => (prev ? { ...prev, ...updated } : updated));
      setProfileMsg("Profile updated successfully!");
    } catch (err: any) {
      setProfileMsg(err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) {
      alert("New password must be at least 6 characters.");
      return;
    }
    setChangingPw(true);
    setPwMsg("");
    try {
      await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(pwForm),
      });
      setPwMsg("Password changed successfully!");
      setPwForm({ currentPassword: "", newPassword: "" });
    } catch (err: any) {
      setPwMsg(err.message || "Failed to change password");
    } finally {
      setChangingPw(false);
    }
  }

  return (
    <section>
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">My Profile</h1>
      </div>

      {loading ? (
        <div className="skeleton h-64 max-w-4xl rounded-[22px]" />
      ) : (
        <div className="grid gap-8 lg:grid-cols-2 max-w-4xl">
        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="text-xl font-bold">Personal Information</h2>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Email (Read Only)</label>
              <input
                value={profile?.email || ""}
                disabled
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-surface text-muted cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-muted block mb-1">First Name</label>
                <input
                  value={editForm.firstName}
                  onChange={(e) => setEditForm((f) => ({ ...f, firstName: e.target.value }))}
                  required
                  className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-muted block mb-1">Last Name</label>
                <input
                  value={editForm.lastName}
                  onChange={(e) => setEditForm((f) => ({ ...f, lastName: e.target.value }))}
                  required
                  className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Phone Number</label>
              <input
                value={editForm.phone}
                onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Account Role</label>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-accent/20 text-accent-deep">
                {profile?.role || "TENANT"}
              </span>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-full bg-accent text-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
            >
              {savingProfile ? "Saving…" : "Update Profile"}
            </button>

            {profileMsg && (
              <p className="text-sm font-semibold text-accent-deep">{profileMsg}</p>
            )}
          </form>
        </div>

        <div className="rounded-[22px] bg-board p-6 border-2 border-ink shadow-[4px_4px_0_var(--ink)] space-y-4">
          <h2 className="text-xl font-bold">Security & Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="text-sm font-semibold text-muted block mb-1">Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                required
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-muted block mb-1">New Password</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                required
                minLength={6}
                placeholder="At least 6 characters"
                className="w-full rounded-xl border-2 border-line px-4 py-3 text-base bg-bg"
              />
            </div>

            <button
              type="submit"
              disabled={changingPw}
              className="rounded-full border-2 border-ink px-6 py-3 font-semibold hover:bg-ink hover:text-board disabled:opacity-50 transition-colors"
            >
              {changingPw ? "Changing…" : "Change Password"}
            </button>

            {pwMsg && (
              <p className="text-sm font-semibold text-accent-deep">{pwMsg}</p>
            )}
          </form>
        </div>
      </div>
      )}
    </section>
  );
}
