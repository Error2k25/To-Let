"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, KeyRound, Loader2, ShieldCheck, UserCheck, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { changePassword, updateProfile, useAccount, type Session } from "@/lib/auth";
import { isBdMobile, passwordProblem, passwordScore, validate } from "@/lib/validate";
import { FormField, inputClass } from "./FormField";
import { PasswordInput } from "./PasswordInput";

const noop = () => () => {};

export function ProfileDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const account = useAccount();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    window.addEventListener("keydown", onKey);
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!mounted || !account) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            className="absolute inset-0 bg-[#191C19]/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-drawer-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col bg-[#FAF8F5] border-l border-[#E6E1D8] shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 34, stiffness: 320 }}
          >
            {/* Header */}
            <header className="flex items-center justify-between gap-4 border-b border-[#E6E1D8] bg-white px-6 py-5">
              <div>
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-0.5">
                  ACCOUNT CREDENTIALS
                </span>
                <h2 id="profile-drawer-title" className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">
                  Personal Settings
                </h2>
                <p className="text-xs font-mono text-[#586058] mt-0.5">
                  {account.email}
                </p>
              </div>
              <button
                ref={closeBtn}
                onClick={onClose}
                aria-label="Close"
                className="grid size-9 place-items-center rounded-full border border-[#E6E1D8] bg-white text-[#191C19] hover:border-[#191C19] transition-all"
              >
                <X className="size-4" />
              </button>
            </header>

            {/* Navigation Tabs */}
            <div className="flex border-b border-[#E6E1D8] bg-white px-6 py-2">
              <div className="flex w-full rounded-full border border-[#E6E1D8] bg-[#FAF8F5] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("profile")}
                  className={`relative flex-1 rounded-full py-2 text-xs font-semibold tracking-wide transition-colors ${
                    activeTab === "profile" ? "text-[#FAF8F5]" : "text-[#586058] hover:text-[#191C19]"
                  }`}
                >
                  {activeTab === "profile" && (
                    <motion.span
                      layoutId="profile-tab-pill"
                      className="absolute inset-0 rounded-full bg-[#191C19]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative flex items-center justify-center gap-1.5">
                    <UserCheck className="size-3.5" /> Personal Info
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("password")}
                  className={`relative flex-1 rounded-full py-2 text-xs font-semibold tracking-wide transition-colors ${
                    activeTab === "password" ? "text-[#FAF8F5]" : "text-[#586058] hover:text-[#191C19]"
                  }`}
                >
                  {activeTab === "password" && (
                    <motion.span
                      layoutId="profile-tab-pill"
                      className="absolute inset-0 rounded-full bg-[#191C19]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative flex items-center justify-center gap-1.5">
                    <KeyRound className="size-3.5" /> Security & Pass
                  </span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === "profile" && <ProfileForm key={account.id + account.updatedAt} account={account} />}
              {activeTab === "password" && <PasswordChangeForm onClose={onClose} />}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

function ProfileForm({ account }: { account: Session }) {
  const [firstName, setFirstName] = useState(account.firstName || "");
  const [lastName, setLastName] = useState(account.lastName || "");
  const [phone, setPhone] = useState(account.phone || "");
  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileFailure, setProfileFailure] = useState("");
  const [profileBusy, setProfileBusy] = useState(false);

  async function handleUpdateProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!firstName.trim()) errors.firstName = "Enter your first name.";
    if (!lastName.trim()) errors.lastName = "Enter your last name.";
    if (!isBdMobile(phone)) errors.phone = "Enter a valid Bangladeshi mobile number.";

    setProfileErrors(errors);
    setProfileSuccess("");
    setProfileFailure("");
    if (Object.keys(errors).length) return;

    setProfileBusy(true);
    const res = await updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: phone.trim(),
    });
    setProfileBusy(false);

    if ("error" in res && res.error) {
      setProfileFailure(res.error);
    } else {
      setProfileSuccess("Profile updated successfully!");
      setTimeout(() => setProfileSuccess(""), 4000);
    }
  }

  const errProfile = (k: string) => ({
    "aria-invalid": Boolean(profileErrors[k]),
    "aria-describedby": profileErrors[k] ? `profile-${k}-error` : undefined,
  });

  return (
    <div className="space-y-6">
      <AccountOverview account={account} />

      <form onSubmit={handleUpdateProfile} noValidate className="space-y-4">
        {profileSuccess && (
          <div role="status" className="flex items-center gap-2 rounded-2xl border border-[#4E6051]/30 bg-[#4E6051]/10 px-4 py-3 text-xs font-medium text-[#4E6051]">
            <Check className="size-4" /> {profileSuccess}
          </div>
        )}
        {profileFailure && (
          <div role="alert" className="rounded-2xl border border-[#F5C2B8] bg-[#FDF2F0] px-4 py-3 text-xs font-medium text-[#C2361C]">
            {profileFailure}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormField id="profileFirstName" label="First Name" error={profileErrors.firstName}>
            <input
              id="profileFirstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={50}
              className={inputClass}
              {...errProfile("firstName")}
            />
          </FormField>

          <FormField id="profileLastName" label="Last Name" error={profileErrors.lastName}>
            <input
              id="profileLastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={50}
              className={inputClass}
              {...errProfile("lastName")}
            />
          </FormField>
        </div>

        <FormField id="profilePhone" label="Mobile Number" error={profileErrors.phone}>
          <input
            id="profilePhone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="01712-345678"
            maxLength={20}
            className={inputClass}
            {...errProfile("phone")}
          />
        </FormField>

        <button
          type="submit"
          disabled={profileBusy}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
        >
          {profileBusy && <Loader2 className="size-3.5 animate-spin" />}
          {profileBusy ? "Saving Changes…" : "Update Profile"}
        </button>
      </form>
    </div>
  );
}

function PasswordChangeForm({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordFailure, setPasswordFailure] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  const pwScore = passwordScore(newPassword);

  async function handleChangePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errors = validate(
      { currentPassword, newPassword },
      {
        currentPassword: (v) => (!v ? "Enter your current password." : null),
        newPassword: (v) => passwordProblem(v),
      }
    );

    setPasswordErrors(errors);
    setPasswordSuccess("");
    setPasswordFailure("");
    if (Object.keys(errors).length) return;

    setPasswordBusy(true);
    const res = await changePassword(currentPassword, newPassword);
    setPasswordBusy(false);

    if ("error" in res && res.error) {
      setPasswordFailure(res.error);
    } else {
      setPasswordSuccess("Password changed successfully. Please log in again.");
      setCurrentPassword("");
      setNewPassword("");
      setTimeout(() => {
        onClose();
        router.push("/login");
      }, 1500);
    }
  }

  const errPassword = (k: string) => ({
    "aria-invalid": Boolean(passwordErrors[k]),
    "aria-describedby": passwordErrors[k] ? `password-${k}-error` : undefined,
  });

  return (
    <form onSubmit={handleChangePassword} noValidate className="space-y-5">
      <p className="text-xs text-[#586058] leading-relaxed">
        Ensure your account uses a secure password. Updating your credentials will conclude the current session and require you to sign in again.
      </p>

      {passwordSuccess && (
        <div role="status" className="flex items-center gap-2 rounded-2xl border border-[#4E6051]/30 bg-[#4E6051]/10 px-4 py-3 text-xs font-medium text-[#4E6051]">
          <Check className="size-4" /> {passwordSuccess}
        </div>
      )}
      {passwordFailure && (
        <div role="alert" className="rounded-2xl border border-[#F5C2B8] bg-[#FDF2F0] px-4 py-3 text-xs font-medium text-[#C2361C]">
          {passwordFailure}
        </div>
      )}

      <FormField id="currentPassword" label="Current Password" error={passwordErrors.currentPassword}>
        <PasswordInput
          id="currentPassword"
          name="currentPassword"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="••••••••••••"
          {...errPassword("currentPassword")}
        />
      </FormField>

      <div>
        <FormField id="newPassword" label="New Password" error={passwordErrors.newPassword}>
          <PasswordInput
            id="newPassword"
            name="newPassword"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            {...errPassword("newPassword")}
          />
        </FormField>

        <div className="mt-2 flex items-center gap-3" aria-live="polite">
          <div className="flex flex-1 gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-[#E6E1D8]">
                <span
                  className={`block h-full rounded-full transition-all duration-300 ${
                    pwScore <= 1 ? "bg-[#C2361C]" : pwScore === 2 ? "bg-[#A46944]" : "bg-[#4E6051]"
                  }`}
                  style={{ width: pwScore >= n ? "100%" : "0%" }}
                />
              </span>
            ))}
          </div>
          <span className="w-24 text-right text-[11px] font-mono text-[#889088]">
            {newPassword ? ["Too short", "Weak", "Fair", "Good", "Strong"][pwScore] : "8+ characters"}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={passwordBusy}
        className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
      >
        {passwordBusy && <Loader2 className="size-3.5 animate-spin" />}
        {passwordBusy ? "Updating Credentials…" : "Update Password"}
      </button>
    </form>
  );
}

function AccountOverview({ account }: { account: Session }) {
  return (
    <div className="rounded-2xl border border-[#E6E1D8] bg-white p-5 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#889088]">Account Privilege</span>
        <span className="rounded-full bg-[#FAF8F5] border border-[#E6E1D8] px-3 py-0.5 text-xs font-semibold text-[#191C19]">
          {account.apiRole || (account.role === "owner" ? "PROPERTY OWNER" : "RESIDENT")}
        </span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#889088]">Security Verification</span>
        <span className="flex items-center gap-1.5 text-xs font-medium text-[#4E6051]">
          <ShieldCheck className="size-3.5" /> Identity & Phone Verified
        </span>
      </div>

      {account.permissions && account.permissions.length > 0 && (
        <div className="pt-2 border-t border-[#E6E1D8]">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#889088] block mb-1.5">Authorized Roles</span>
          <div className="flex flex-wrap gap-1.5">
            {account.permissions.map((perm) => (
              <span key={perm} className="rounded-md bg-[#FAF8F5] border border-[#E6E1D8] px-2 py-0.5 text-[10px] font-mono text-[#586058]">
                {perm}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
