"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Loader2, RotateCw } from "lucide-react";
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
const slide = { initial: { opacity: 0, x: 40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -40 }, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const } };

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
    <p role="alert" className="rounded-2xl border-2 border-accent-deep bg-board px-4 py-3 text-sm font-semibold text-accent-deep">
      {failure}
    </p>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {step === "details" && (
        <motion.form key="details" {...slide} onSubmit={submitDetails} noValidate onChange={clearOnEdit(setErrors)} className="space-y-5">
          {alert}
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold">I&rsquo;m here to</legend>
            <div className="flex rounded-full bg-surface p-1">
              {(
                [
                  ["renter", "Find a home"],
                  ["owner", "Let my home"],
                ] as const
              ).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRole(id)} aria-pressed={role === id} className="relative flex-1 rounded-full py-2.5 text-sm font-semibold">
                  {role === id && <motion.span layoutId="role-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  <span className={`relative ${role === id ? "text-board" : "text-muted"}`}>{label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="firstName" label="First name" error={errors.firstName}>
              <input id="firstName" name="firstName" autoComplete="given-name" maxLength={50} className={inputClass} {...err("firstName")} />
            </FormField>
            <FormField id="lastName" label="Last name" error={errors.lastName}>
              <input id="lastName" name="lastName" autoComplete="family-name" maxLength={50} className={inputClass} {...err("lastName")} />
            </FormField>
          </div>

          <FormField id="phone" label="Mobile number" hint="we'll text a code" error={errors.phone}>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01712-345678" maxLength={20} className={inputClass} {...err("phone")} />
          </FormField>

          <FormField id="email" label="Email" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" maxLength={120} className={inputClass} {...err("email")} />
          </FormField>

          <div>
            <FormField id="password" label="Password" error={errors.password}>
              <PasswordInput id="password" name="password" autoComplete="new-password" maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} {...err("password")} />
            </FormField>
            <div className="mt-2 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1.5">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                    <motion.span className={`block h-full rounded-full ${score <= 1 ? "bg-accent-deep" : score === 2 ? "bg-accent" : "bg-lagoon"}`} initial={false} animate={{ width: score >= n ? "100%" : "0%" }} transition={{ duration: 0.3 }} />
                  </span>
                ))}
              </div>
              <span className="w-20 text-right text-sm font-semibold text-muted">{password ? STRENGTH[score] : "8+ characters"}</span>
            </div>
          </div>

          <div>
            <label className="flex items-start gap-3 text-sm">
              <input id="consent" name="consent" type="checkbox" className="mt-0.5 size-5 accent-ink" {...err("consent")} />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-semibold underline">
                  terms of use
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="font-semibold underline">
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.consent && (
              <p id="consent-error" role="alert" className="mt-1.5 text-sm font-semibold text-accent-deep">
                {errors.consent}
              </p>
            )}
          </div>

          <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-4 font-bold text-ink hover:bg-ink hover:text-board disabled:opacity-70 sm:px-6">
            {busy && <Loader2 className="size-4 animate-spin" />}
            {busy ? "Creating account…" : "Create account"}
          </button>
          <p className="text-center text-muted">
            Already have an account?{" "}
            <Link href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-bold text-ink underline">
              Log in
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
            className="flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"
          >
            <ArrowLeft className="size-4" /> Change details
          </button>
          <div>
            <h2 className="text-lg font-bold sm:text-xl">Check your messages</h2>
            <p className="mt-1 text-muted">We sent a 6-digit code to {sent.phone}.</p>
          </div>
          {alert}
          <CodeInput value={code} onChange={setCode} />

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
            {busy ? "Verifying…" : "Verify and continue"}
          </button>
        </motion.form>
      )}

      {step === "done" && (
        <motion.div key="done" {...slide} className="flex flex-col items-start gap-4 sm:gap-6">
          <motion.div initial={{ scale: 2.2, rotate: -16, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
            <Sign>
              <p className="type-sign text-4xl sm:text-5xl">Welcome home</p>
              <p className="font-bangla text-base text-ink sm:text-lg" lang="bn">
                স্বাগতম
              </p>
            </Sign>
          </motion.div>
          <p className="text-base sm:text-lg">You&rsquo;re signed in, {sent.name}. Start saving homes and booking tours.</p>
          <button onClick={() => router.push(role === "owner" && next === "/" ? "/list-your-home" : next)} className="rounded-full bg-accent px-4 py-3 font-bold text-ink hover:bg-ink hover:text-board sm:px-6">
            {role === "owner" && next === "/" ? "List your home" : "Continue"}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** One real input (so SMS autofill, paste and screen readers work) drawn as six boxes. */
export function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <label className="relative block">
      <span className="sr-only">6-digit code</span>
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
            <div key={i} className={`grid aspect-[4/5] place-items-center rounded-2xl border-2 bg-board text-xl font-bold transition-colors sm:text-2xl ${active ? "border-ink" : value[i] ? "border-ink/60" : "border-line"}`}>
              <AnimatePresence mode="popLayout">
                {value[i] ? (
                  <motion.span key={value[i] + i} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>
                    {value[i]}
                  </motion.span>
                ) : (
                  active && <span className="h-6 w-0.5 animate-pulse bg-ink" />
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </label>
  );
}
