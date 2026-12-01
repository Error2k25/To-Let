"use client";

import { useState } from "react";
import { logIn } from "@/lib/auth";
import { FormField } from "@/components/FormField";

export function AdminLoginForm() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await logIn(email, password);
      if ("error" in res) {
        setError(res.error ?? "Login failed.");
        return;
      }
      window.location.href = "/admin/dashboard";
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FormField id="email" label="Email address" hint="Platform admin email">
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          className="w-full rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#191C19] placeholder-[#889088] transition-all focus:border-[#191C19] focus:bg-white focus:outline-none"
          value={email}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
        />
      </FormField>
      <FormField id="password" label="Password" hint="Your admin password">
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          className="w-full rounded-xl border border-[#E6E1D8] bg-[#FAF8F5] px-4 py-3 text-sm text-[#191C19] placeholder-[#889088] transition-all focus:border-[#191C19] focus:bg-white focus:outline-none"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        />
      </FormField>
      {error && (
        <div id="login-error" role="alert" className="rounded-xl border border-[#F5C2B8] bg-[#FDF2F0] p-3 text-xs font-semibold text-[#C2361C]">
          {error}
        </div>
      )}
      <button
        type="submit"
        disabled={busy}
        className="w-full cursor-pointer rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] transition-all hover:bg-black disabled:opacity-50"
      >
        {busy ? "Authenticating…" : "Authenticate Session"}
      </button>
    </form>
  );
}
