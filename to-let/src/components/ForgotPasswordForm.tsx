"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Loader2, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { forgotPassword, resetPassword } from "@/lib/auth";
import { formatPhoneForApi, isBdMobile, passwordProblem, passwordScore, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { PasswordInput } from "./PasswordInput";
import { CodeInput } from "./RegisterForm";

const phoneRules = {
  phone: (v: string) => (isBdMobile(v) ? null : "Enter your registered mobile number, like 01712-345678."),
};

const resetRules = {
  newPassword: (v: string) => passwordProblem(v),
};

const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];
const slide = { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } };

export function ForgotPasswordForm() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp" | "done">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const score = passwordScore(newPassword);

  useEffect(() => {
    if (step !== "otp" || resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, resendCooldown]);

  async function handleRequestOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)]));
    const found = validate(values, phoneRules);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) return document.getElementById(Object.keys(found)[0])?.focus();

    setBusy(true);
    const formatted = formatPhoneForApi(values.phone);
    const res = await forgotPassword(formatted);
    setBusy(false);

    if ("error" in res && res.error) {
      return setFailure(res.error);
    }

    setPhone(values.phone);
    setOtp("");
    setNewPassword("");
    setResendCooldown(60);
    setStep("otp");
  }

  async function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (otp.length !== 6) return setFailure("Enter the 6-digit verification code.");
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)]));
    const found = validate(values, resetRules);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) return document.getElementById(Object.keys(found)[0])?.focus();

    setBusy(true);
    const formatted = formatPhoneForApi(phone);
    const res = await resetPassword({
      phone: formatted,
      otp,
      newPassword: values.newPassword,
    });
    setBusy(false);

    if ("error" in res && res.error) {
      return setFailure(res.error);
    }

    setStep("done");
  }

  async function handleResend() {
    if (resendCooldown > 0 || resendBusy || !phone) return;
    setResendBusy(true);
    setFailure("");
    const formatted = formatPhoneForApi(phone);
    const res = await forgotPassword(formatted);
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
      {step === "phone" && (
        <motion.form key="phone" {...slide} onSubmit={handleRequestOtp} noValidate onChange={clearOnEdit(setErrors)} className="space-y-5">
          <AnimatePresence>{alert}</AnimatePresence>

          <p className="text-xs text-[#586058] leading-relaxed">
            Enter the registered mobile phone number associated with your account. A 6-digit verification code will be dispatched via SMS.
          </p>

          <FormField id="phone" label="Registered Mobile Number" error={errors.phone}>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="01712-345678"
              maxLength={20}
              className={inputClass}
              {...err("phone")}
            />
          </FormField>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Transmitting Code…" : "Dispatch Recovery Code"}
          </button>

          <p className="text-center text-xs text-[#586058] pt-1">
            Recalled your password?{" "}
            <Link href="/login" className="font-semibold text-[#191C19] underline underline-offset-2 hover:text-[#4E6051]">
              Sign in
            </Link>
          </p>
        </motion.form>
      )}

      {step === "otp" && (
        <motion.form key="otp" {...slide} onSubmit={handleResetPassword} noValidate onChange={clearOnEdit(setErrors)} className="space-y-5">
          <button
            type="button"
            onClick={() => {
              setFailure("");
              setStep("phone");
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#586058] hover:text-[#191C19]"
          >
            <ArrowLeft className="size-3.5" /> Adjust mobile number
          </button>

          <div>
            <h2 className="font-display text-lg font-normal sm:text-xl text-[#191C19]">
              Enter Recovery Code
            </h2>
            <p className="mt-1 text-xs text-[#586058]">
              A 6-digit recovery code was transmitted to {phone}.
            </p>
          </div>

          <AnimatePresence>{alert}</AnimatePresence>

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

          <div>
            <FormField id="newPassword" label="New Password" error={errors.newPassword}>
              <PasswordInput
                id="newPassword"
                name="newPassword"
                autoComplete="new-password"
                maxLength={128}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                {...err("newPassword")}
              />
            </FormField>
            <div className="mt-2 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className="h-1 flex-1 overflow-hidden rounded-full bg-[#E6E1D8]">
                    <motion.span
                      className={`block h-full rounded-full ${score <= 1 ? "bg-[#C2361C]" : score === 2 ? "bg-[#A46944]" : "bg-[#4E6051]"}`}
                      initial={false}
                      animate={{ width: score >= n ? "100%" : "0%" }}
                      transition={{ duration: 0.3 }}
                    />
                  </span>
                ))}
              </div>
              <span className="w-24 text-right text-[11px] font-mono text-[#889088]">
                {newPassword ? STRENGTH[score] : "8+ characters"}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Updating…" : "Reset & Save Password"}
          </button>
        </motion.form>
      )}

      {step === "done" && (
        <motion.div key="done" {...slide} className="flex flex-col items-start gap-4 sm:gap-6">
          <div className="flex items-center gap-3 text-[#4E6051]">
            <CheckCircle2 className="size-6" />
            <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19]">
              Password reset verified
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
            Your account credentials have been securely refreshed. You may now sign in using your updated password.
          </p>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
          >
            Sign in now
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
