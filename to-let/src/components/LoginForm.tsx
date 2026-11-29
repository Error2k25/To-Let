"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2, RotateCw } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getRoleDashboard, logIn, resendOtp, verifyOtp } from "@/lib/auth";
import { isEmail, safeNext, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { PasswordInput } from "./PasswordInput";
import { CodeInput } from "./RegisterForm";

const rules = {
  email: (v: string) => (!v ? "Enter your email address." : isEmail(v) ? null : "Enter a valid email address."),
  password: (v: string) => (v ? null : "Enter your password."),
};

const slide = { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } };

export function LoginForm() {
  const next = safeNext(useSearchParams().get("next"));
  const [step, setStep] = useState<"login" | "verify">("login");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [unverifiedPhone, setUnverifiedPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [resendBusy, setResendBusy] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (step !== "verify" || resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, resendCooldown]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)]));
    const found = validate(values, rules);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) return document.getElementById(Object.keys(found)[0])?.focus();

    setBusy(true);
    const res = await logIn(values.email, values.password);
    setBusy(false);

    if ("error" in res && res.error) {
      if ("requiresVerification" in res && res.requiresVerification) {
        setUnverifiedPhone(res.phone || "");
        setFailure("");
        setOtp("");
        setStep("verify");
        setResendCooldown(60);
        return;
      }
      return setFailure(res.error);
    }

    const role = ("ok" in res && res.ok) ? (res.user.apiRole || res.user.role) : undefined;
    const destination = (next && next !== "/") ? next : getRoleDashboard(role);
    window.location.href = destination;
  }

  async function submitOtp(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return setFailure("Enter all 6 digits.");
    setBusy(true);
    const res = await verifyOtp(unverifiedPhone, otp);
    setBusy(false);
    if ("error" in res && res.error) return setFailure(res.error);
    const role = ("ok" in res && res.ok) ? (res.user.apiRole || res.user.role) : undefined;
    const destination = (next && next !== "/") ? next : getRoleDashboard(role);
    window.location.href = destination;
  }

  async function handleResend() {
    if (resendCooldown > 0 || resendBusy || !unverifiedPhone) return;
    setResendBusy(true);
    setFailure("");
    const res = await resendOtp(unverifiedPhone);
    setResendBusy(false);
    if ("error" in res && res.error) {
      setFailure(res.error);
    } else {
      setResendCooldown(60);
    }
  }

  const err = (k: string) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${k}-error` : undefined });
  const alert = failure && (
    <motion.p role="alert" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: [0, -6, 6, -3, 0] }} exit={{ opacity: 0 }} transition={{ type: "tween", duration: 0.4 }} className="rounded-2xl border-2 border-accent-deep bg-board px-4 py-3 text-sm font-semibold text-accent-deep">
      {failure}
    </motion.p>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === "login" && (
        <motion.form key="login" {...slide} onSubmit={submit} noValidate onChange={clearOnEdit(setErrors)} className="space-y-5">
          <AnimatePresence>{alert}</AnimatePresence>

          <FormField id="email" label="Email address" error={errors.email}>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="name@example.com" maxLength={120} className={inputClass} {...err("email")} />
          </FormField>

          <div>
            <FormField id="password" label="Password" error={errors.password}>
              <PasswordInput id="password" name="password" autoComplete="current-password" maxLength={128} {...err("password")} />
            </FormField>
            <Link href="/forgot-password" className="mt-2 inline-block text-sm font-semibold underline hover:text-accent-deep">
              Forgot your password?
            </Link>
          </div>

          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-4 font-bold text-ink hover:bg-ink hover:text-board disabled:opacity-70 sm:px-6">
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "Logging in…" : "Log in"}
          </button>

          <p className="text-center text-muted">
            New to Tolet?{" "}
            <Link href={`/register${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-ink underline">
              Create an account
            </Link>
          </p>
        </motion.form>
      )}

      {step === "verify" && (
        <motion.form key="verify" {...slide} onSubmit={submitOtp} noValidate className="space-y-5">
          <button
            type="button"
            onClick={() => {
              setFailure("");
              setStep("login");
            }}
            className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Back to log in
          </button>

          <div>
            <h2 className="text-lg font-bold sm:text-xl">Phone verification needed</h2>
            <p className="mt-1 text-muted">
              Please enter the 6-digit code sent to {unverifiedPhone || "your phone"} before logging in.
            </p>
          </div>

          {alert}
          <CodeInput value={otp} onChange={setOtp} />

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Didn&rsquo;t get the code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || resendBusy}
              className="flex items-center gap-1.5 font-bold text-ink underline disabled:text-muted disabled:no-underline"
            >
              {resendBusy && <RotateCw className="size-3.5 animate-spin" />}
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
            </button>
          </div>

          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-4 font-bold text-ink hover:bg-ink hover:text-board disabled:opacity-70 sm:px-6">
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "Verifying…" : "Verify and log in"}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
