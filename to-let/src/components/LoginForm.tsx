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

const slide = { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } };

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
    <motion.div
      role="alert"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="rounded-2xl border border-[#F5C2B8] bg-[#FDF2F0] px-4 py-3 text-xs font-medium text-[#C2361C]"
    >
      {failure}
    </motion.div>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === "login" && (
        <motion.form key="login" {...slide} onSubmit={submit} noValidate onChange={clearOnEdit(setErrors)} className="space-y-5">
          <AnimatePresence>{alert}</AnimatePresence>

          <FormField id="email" label="Email Address" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="e.g. resident@example.com"
              maxLength={120}
              className={inputClass}
              {...err("email")}
            />
          </FormField>

          <div>
            <FormField id="password" label="Password" error={errors.password}>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                maxLength={128}
                {...err("password")}
              />
            </FormField>
            <div className="mt-2 text-right">
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-[#586058] underline underline-offset-2 hover:text-[#191C19]"
              >
                Forgot your password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Authorizing…" : "Authorize & Sign In"}
          </button>

          <p className="text-center text-xs text-[#586058] pt-2">
            New to Atelier?{" "}
            <Link
              href={`/register${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-semibold text-[#191C19] underline underline-offset-2 hover:text-[#4E6051]"
            >
              Create private account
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
            className="flex items-center gap-1.5 text-xs font-semibold text-[#586058] hover:text-[#191C19]"
          >
            <ArrowLeft className="size-3.5" /> Back to sign in
          </button>

          <div>
            <h2 className="font-display text-lg font-normal sm:text-xl text-[#191C19]">
              Phone verification required
            </h2>
            <p className="mt-1 text-xs text-[#586058]">
              Enter the 6-digit verification code transmitted to {unverifiedPhone || "your mobile"}.
            </p>
          </div>

          {alert}
          <CodeInput value={otp} onChange={setOtp} />

          <div className="flex items-center justify-between text-xs">
            <span className="text-[#889088]">Didn&rsquo;t receive code?</span>
            <button
              type="button"
              onClick={handleResend}
              disabled={resendCooldown > 0 || resendBusy}
              className="flex items-center gap-1.5 font-semibold text-[#191C19] underline disabled:text-[#889088] disabled:no-underline"
            >
              {resendBusy && <RotateCw className="size-3 animate-spin" />}
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
            </button>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Verifying…" : "Verify and Continue"}
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
