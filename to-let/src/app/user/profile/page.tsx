"use client";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  profilePhoto: string | null;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export default function UserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", phone: "" });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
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
        setPhotoPreview(data.profilePhoto || null);
      })
      .catch(() => setProfile(null))
      .finally(() => setLoading(false));
  }, []);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg("");
    try {
      const formData = new FormData();
      if (editForm.firstName) formData.append("firstName", editForm.firstName);
      if (editForm.lastName) formData.append("lastName", editForm.lastName);
      if (editForm.phone) formData.append("phone", editForm.phone);
      if (photoFile) formData.append("profilePhoto", photoFile);

      const updated = await apiRequest<UserProfile>("/users/profile", {
        method: "PUT",
        body: formData,
      });
      setProfile((prev) => (prev ? { ...prev, ...updated } : updated));
      setPhotoPreview(updated.profilePhoto || null);
      setPhotoFile(null);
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
      <div className="mb-8 sm:mb-10">
        <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
          RESIDENTIAL CREDENTIALS & SECURITY
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
          Resident Profile & Security
        </h1>
        <p className="text-[#586058] text-xs sm:text-sm mt-1">
          Manage personal verification details, residential contact number, and account credentials.
        </p>
      </div>

      {loading ? (
        <div className="h-64 max-w-4xl rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
      ) : (
        <div className="grid gap-8 lg:grid-cols-2 max-w-4xl">
          <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
                CONTACT INFORMATION
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Personal Details</h2>
            </div>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Email (Read Only)</label>
                <input
                  value={profile?.email || ""}
                  disabled
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#889088] cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">First Name</label>
                  <input
                    value={editForm.firstName}
                    onChange={(e) => setEditForm((f) => ({ ...f, firstName: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Last Name</label>
                  <input
                    value={editForm.lastName}
                    onChange={(e) => setEditForm((f) => ({ ...f, lastName: e.target.value }))}
                    required
                    className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Phone Number</label>
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>

              {photoPreview && (
                <div className="flex items-center gap-4">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Profile Photo</label>
                  <img
                    src={photoPreview}
                    alt="Profile"
                    className="size-16 rounded-full object-cover border border-[#E6E1D8]"
                  />
                </div>
              )}
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Upload Profile Photo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setPhotoFile(file);
                    if (file) {
                      const url = URL.createObjectURL(file);
                      setPhotoPreview(url);
                    }
                  }}
                  className="block w-full text-xs text-[#586058] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FAF8F5] file:text-[#191C19] hover:file:bg-[#E6E1D8]"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Account Role</label>
                <span className="inline-block px-3 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#FAF8F5] border border-[#E6E1D8] text-[#586058]">
                  {profile?.role || "TENANT"}
                </span>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="cursor-pointer rounded-full bg-[#191C19] text-[#FAF8F5] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider hover:bg-black disabled:opacity-50 transition-all shadow-2xs"
              >
                {savingProfile ? "Saving…" : "Update Profile"}
              </button>

              {profileMsg && (
                <p className="text-xs font-medium text-[#4E6051] mt-2">{profileMsg}</p>
              )}
            </form>
          </div>

          <div className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
                ACCESS PASSKEY
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">Security & Password</h2>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">Current Password</label>
                <input
                  type="password"
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  required
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1">New Password</label>
                <input
                  type="password"
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#E6E1D8] px-3.5 py-2.5 bg-[#FAF8F5] text-sm text-[#191C19] focus:border-[#191C19] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={changingPw}
                className="cursor-pointer rounded-full border border-[#E6E1D8] bg-white px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] disabled:opacity-50 transition-all shadow-2xs"
              >
                {changingPw ? "Changing…" : "Change Password"}
              </button>

              {pwMsg && (
                <p className="text-xs font-medium text-[#4E6051] mt-2">{pwMsg}</p>
              )}
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
