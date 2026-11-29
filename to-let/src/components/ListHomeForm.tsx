"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { categories, neighborhoods } from "@/lib/data";
import { useStored } from "@/lib/storage";
import { isBdMobile, isEmail, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { Select } from "./Select";
import { Sign } from "./Sign";

type Request = Record<string, string> & { sentAt: string };
const NO_REQUESTS: Request[] = [];

const rules = {
  name: (v: string) => (v.length < 2 ? "Enter your full name." : null),
  phone: (v: string) => (isBdMobile(v) ? null : "Enter a Bangladeshi mobile number, like 017XX-XXXXXX."),
  email: (v: string) => (!v || isEmail(v) ? null : "Check the email address, or leave it blank."),
  area: (v: string) => (v ? null : "Choose where the home is."),
  rent: (v: string) => (Number(v) >= 5000 && Number(v) <= 2000000 ? null : "Enter a monthly rent between ৳5,000 and ৳20,00,000."),
  consent: (v: string) => (v === "on" ? null : "You need to agree before we can contact you."),
};

export function ListHomeForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Request | null>(null);
  const [, setRequests] = useStored("tolet:list-requests", NO_REQUESTS);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).slice(0, 1000)]));
    const found = validate(values, rules);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    const req = { ...values, sentAt: new Date().toISOString() };
    setRequests((all) => [...all, req]);
    setSent(req);
  }

  const err = (k: string) => ({ "aria-invalid": Boolean(errors[k]), "aria-describedby": errors[k] ? `${k}-error` : undefined });

  return (
    <AnimatePresence mode="wait">
      {sent ? (
        <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start gap-4 sm:gap-6 rounded-[22px] bg-board p-6 sm:p-8">
          <motion.div initial={{ scale: 2.2, rotate: -16, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
            <Sign>
              <p className="type-sign text-4xl sm:text-5xl">Request sent</p>
            </Sign>
          </motion.div>
          <p className="max-w-[48ch] text-base sm:text-lg">
            Thanks, {sent.name.split(" ")[0]}. We&rsquo;ll call {sent.phone} within two working days to arrange a visit to your home in {sent.area}.
          </p>
          <p className="text-sm text-muted">This is a demo: your request is saved on this device only and nobody will call.</p>
          <button onClick={() => setSent(null)} className="rounded-full border-2 border-ink px-5 py-2.5 font-semibold hover:bg-ink hover:text-board">
            List another home
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" exit={{ opacity: 0 }} onSubmit={submit} noValidate onChange={clearOnEdit(setErrors)} className="grid grid-cols-1 gap-5 rounded-[22px] bg-board p-4 sm:grid-cols-2 sm:p-8">
          <FormField id="name" label="Your name" error={errors.name}>
            <input id="name" name="name" autoComplete="name" maxLength={80} className={inputClass} {...err("name")} />
          </FormField>
          <FormField id="phone" label="Mobile number" error={errors.phone}>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="01712-345678" maxLength={20} className={inputClass} {...err("phone")} />
          </FormField>
          <FormField id="email" label="Email" hint="optional" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" maxLength={120} className={inputClass} {...err("email")} />
          </FormField>
          <FormField id="area" label="Neighborhood" error={errors.area}>
            <Select
              id="area"
              name="area"
              placeholder="Choose an area"
              options={[...neighborhoods.map((n) => n.name), "Somewhere else in Dhaka"].map((v) => ({ value: v, label: v }))}
              onChange={() => setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== "area")))}
              className={inputClass}
              {...err("area")}
            />
          </FormField>
          <FormField id="type" label="Type of home">
            <Select
              id="type"
              name="type"
              options={categories.filter((c) => c.id !== "all").map((c) => ({ value: c.label.replace(/s$/, ""), label: c.label.replace(/s$/, "") }))}
              className={inputClass}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="beds" label="Bedrooms">
              <Select id="beds" name="beds" defaultValue="3" options={[1, 2, 3, 4, 5, 6].map((b) => ({ value: String(b), label: String(b) }))} className={inputClass} />
            </FormField>
            <FormField id="rent" label="Rent (৳/month)" error={errors.rent}>
              <input id="rent" name="rent" type="number" inputMode="numeric" min={5000} step={1000} placeholder="85000" className={inputClass} {...err("rent")} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="notes" label="Anything we should know?" hint="optional">
              <textarea id="notes" name="notes" rows={3} maxLength={1000} placeholder="Floor, lift, parking, generator, when it's free…" className={inputClass} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-start gap-3 text-sm">
              <input id="consent" name="consent" type="checkbox" className="mt-0.5 size-5 accent-ink" {...err("consent")} />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-semibold underline">
                  terms
                </Link>{" "}
                and to Tolet contacting me about this home, as described in the{" "}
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
          <button type="submit" className="rounded-full bg-accent px-4 py-4 font-bold text-ink hover:bg-ink hover:text-board sm:col-span-2 sm:justify-self-start sm:px-10">
            Send request
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
