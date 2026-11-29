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
    <form onSubmit={handleSubmit} className="space-y-4 max-w-[28ch]">
      <FormField id="email" label="Email address" hint="Platform admin email">
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          className="input"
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
          className="input"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
        />
      </FormField>
      {error && (
        <p id="login-error" role="alert" className="mt-1.5 text-sm font-semibold text-accent-deep">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className={`rounded-full px-5 py-3 font-bold disabled:opacity-70 ${
          busy ? "bg-surface text-muted" : "bg-accent text-ink hover:bg-ink hover:text-board"
        }`}
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
