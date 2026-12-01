"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, Loader2, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { register, resendOtp, verifyOtp, type Role } from "@/lib/auth";
import { formatPhoneForApi, isBdMobile, isEmail, passwordProblem, passwordScore, safeNext, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { PasswordInput } from "./PasswordInput";
import { Sign } from "./Sign";

const rules = {
  firstName: (v: string) => (!v ? "Enter your first name." : v.length > 50 ? "Max 50 characters." : null),
  lastName: (v: string) => (!v ? "Enter your last name." : v.length > 50 ? "Max 50 characters." : null),
  phone: (v: string) => (isBdMobile(v) ? null : "Enter a Bangladeshi mobile number, like 01712-345678."),
  email: (v: string) => (!v ? "Enter your email address." : isEmail(v) ? null : "Enter a valid email address."),
  password: (v: string) => passwordProblem(v),
  consent: (v: string) => (v === "on" ? null : "You need to agree to the terms to create an account."),
};

const STRENGTH = ["Too short", "Weak", "Fair", "Good", "Strong"];
const slide = { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } };

export function RegisterForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [step, setStep] = useState<"details" | "code" | "done">("details");
  const [role, setRole] = useState<Role>("renter");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(60);
  const [sent, setSent] = useState({ phone: "", name: "" });
  const [code, setCode] = useState("");
  const score = passwordScore(password);

  useEffect(() => {
    if (step !== "code" || resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step, resendCooldown]);

  async function submitDetails(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).slice(0, 200)]));
    const found = validate(values, rules);
    setErrors(found);
    setFailure("");
    if (Object.keys(found).length) return document.getElementById(Object.keys(found)[0])?.focus();

    setBusy(true);
    const phone = formatPhoneForApi(values.phone);
    const res = await register({
      firstName: values.firstName,
      lastName: values.lastName,
      phone,
      email: values.email,
      password: values.password,
      role,
    });
    setBusy(false);

    if ("error" in res && res.error) return setFailure(res.error);
    setSent({ phone: values.phone, name: values.firstName.trim() });
    setCode("");
    setResendCooldown(60);
    setStep("code");
  }

  async function submitCode(e: React.FormEvent) {
    e.preventDefault();
    if (code.length !== 6) return setFailure("Enter all 6 digits.");
    setBusy(true);
    const phone = formatPhoneForApi(sent.phone);
    const res = await verifyOtp(phone, code);
    setBusy(false);
    if ("error" in res && res.error) return setFailure(res.error);
    setFailure("");
    setStep("done");
  }

  async function handleResend() {
    if (resendCooldown > 0 || resendBusy) return;
    setResendBusy(true);
    setFailure("");
    const phone = formatPhoneForApi(sent.phone);
    const res = await resendOtp(phone);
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
      {step === "details" && (
        <motion.form key="details" {...slide} onSubmit={submitDetails} noValidate onChange={clearOnEdit(setErrors)} className="space-y-4">
          <AnimatePresence>{alert}</AnimatePresence>

          <div>
            <span className="mb-1.5 block text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-[#191C19]">
              Account Purpose
            </span>
            <div className="flex rounded-full border border-[#E6E1D8] bg-[#FAF8F5] p-1">
              {(
                [
                  ["renter", "Prospective Resident"],
                  ["owner", "Property Owner"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRole(id)}
                  aria-pressed={role === id}
                  className="relative flex-1 rounded-full py-2 text-xs font-semibold tracking-wide transition-colors"
                >
                  {role === id && (
                    <motion.span
                      layoutId="role-pill"
                      className="absolute inset-0 rounded-full bg-[#191C19]"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className={`relative ${role === id ? "text-[#FAF8F5]" : "text-[#586058]"}`}>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <FormField id="firstName" label="First Name" error={errors.firstName}>
              <input id="firstName" name="firstName" autoComplete="given-name" maxLength={50} placeholder="e.g. Navid" className={inputClass} {...err("firstName")} />
            </FormField>
            <FormField id="lastName" label="Last Name" error={errors.lastName}>
              <input id="lastName" name="lastName" autoComplete="family-name" maxLength={50} placeholder="Chowdhury" className={inputClass} {...err("lastName")} />
            </FormField>
          </div>

          <FormField id="phone" label="Mobile Number" hint="for SMS verification" error={errors.phone}>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01712-345678" maxLength={20} className={inputClass} {...err("phone")} />
          </FormField>

          <FormField id="email" label="Email Address" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="navid@example.com" maxLength={120} className={inputClass} {...err("email")} />
          </FormField>

          <div>
            <FormField id="password" label="Password" error={errors.password}>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                maxLength={128}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                {...err("password")}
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
                {password ? STRENGTH[score] : "8+ characters"}
              </span>
            </div>
          </div>

          <div>
            <label className="flex items-start gap-2.5 text-xs text-[#586058] cursor-pointer">
              <input id="consent" name="consent" type="checkbox" className="mt-0.5 size-4 rounded border-[#E6E1D8] accent-[#191C19]" {...err("consent")} />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-semibold text-[#191C19] underline underline-offset-2">
                  terms of representation
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold text-[#191C19] underline underline-offset-2">
                  privacy covenant
                </Link>
                .
              </span>
            </label>
            {errors.consent && (
              <p id="consent-error" role="alert" className="mt-1.5 text-xs font-medium text-[#C2361C]">
                {errors.consent}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs disabled:opacity-60 mt-2"
          >
            {busy && <Loader2 className="size-3.5 animate-spin" />}
            {busy ? "Registering…" : "Create Private Account"}
          </button>
          <p className="text-center text-xs text-[#586058] pt-1">
            Already possess an account?{" "}
            <Link
              href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}
              className="font-semibold text-[#191C19] underline underline-offset-2 hover:text-[#4E6051]"
            >
              Sign in
            </Link>
          </p>
        </motion.form>
      )}

      {step === "code" && (
        <motion.form key="code" {...slide} onSubmit={submitCode} noValidate className="space-y-5">
          <button
            type="button"
            onClick={() => {
              setFailure("");
              setStep("details");
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#586058] hover:text-[#191C19]"
          >
            <ArrowLeft className="size-3.5" /> Adjust credentials
          </button>
          <div>
            <h2 className="font-display text-lg font-normal sm:text-xl text-[#191C19]">
              SMS Verification Code
            </h2>
            <p className="mt-1 text-xs text-[#586058]">
              A 6-digit confirmation code was dispatched to {sent.phone}.
            </p>
          </div>
          {alert}
          <CodeInput value={code} onChange={setCode} />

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
            {busy ? "Verifying…" : "Verify and Proceed"}
          </button>
        </motion.form>
      )}

      {step === "done" && (
        <motion.div key="done" {...slide} className="flex flex-col items-start gap-4 sm:gap-6">
          <Sign className="w-full">
            <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#889088] block">
              ATELIER WELCOME
            </span>
            <p className="font-display text-2xl sm:text-3xl font-normal text-[#191C19] mt-0.5">Welcome, {sent.name}</p>
            <p className="font-bangla text-xs text-[#586058] mt-1" lang="bn">
              স্বাগতম
            </p>
          </Sign>
          <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
            Your account is verified. You now enjoy full privileges to curate private wishlists, schedule viewings, and communicate directly with our concierge desk.
          </p>
          <button
            onClick={() => router.push(role === "owner" && next === "/" ? "/list-your-home" : next)}
            className="rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
          >
            {role === "owner" && next === "/" ? "List Your Residence" : "Explore Atelier"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Architectural 6-digit code entry component with focused styling */
export function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <label className="relative block">
      <span className="sr-only">6-digit verification code</span>
      <input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        maxLength={6}
        className="absolute inset-0 z-10 w-full cursor-text opacity-0"
      />
      <div className="grid grid-cols-6 gap-2" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => {
          const active = focused && i === Math.min(value.length, 5);
          return (
            <div
              key={i}
              className={`grid aspect-[4/5] place-items-center rounded-xl border bg-white font-mono text-lg font-medium transition-all shadow-2xs ${
                active ? "border-[#191C19] ring-1 ring-[#191C19]" : value[i] ? "border-[#191C19]/60 text-[#191C19]" : "border-[#E6E1D8] text-[#889088]"
              }`}
            >
              <AnimatePresence mode="popLayout">
                {value[i] ? (
                  <motion.span
                    key={value[i] + i}
                    initial={{ y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {value[i]}
                  </motion.span>
                ) : (
                  active && <span className="h-5 w-0.5 animate-pulse bg-[#191C19]" />
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </label>
  );
}
