"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { categories, neighborhoods } from "@/lib/data";
import { useStored } from "@/lib/storage";
import { isBdMobile, isEmail, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { Select } from "./Select";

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
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-start gap-5 rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-6 sm:p-10 shadow-xs"
        >
          <div className="flex items-center gap-2 rounded-full bg-[#4E6051]/10 px-3 py-1 text-xs font-semibold text-[#4E6051] uppercase tracking-wider">
            <CheckCircle className="size-3.5" /> Request Submitted
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
            We look forward to speaking, {sent.name.split(" ")[0]}.
          </h3>
          <p className="max-w-[48ch] text-xs sm:text-sm text-[#586058] leading-relaxed">
            Our residential curation desk will contact <strong className="text-[#191C19]">{sent.phone}</strong> within two business days to arrange the spatial inspection and photography of your residence in {sent.area}.
          </p>
          <p className="text-[11px] text-[#889088] font-mono">
            Demo notice: Submission recorded locally on this device.
          </p>
          <button
            onClick={() => setSent(null)}
            className="rounded-full border border-[#E6E1D8] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all"
          >
            Submit Another Residence
          </button>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          exit={{ opacity: 0 }}
          onSubmit={submit}
          noValidate
          onChange={clearOnEdit(setErrors)}
          className="grid grid-cols-1 gap-5 rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-6 sm:p-10 shadow-xs sm:grid-cols-2"
        >
          <FormField id="name" label="Full Name" error={errors.name}>
            <input id="name" name="name" autoComplete="name" maxLength={80} placeholder="e.g. Tariq Rahman" className={inputClass} {...err("name")} />
          </FormField>
          <FormField id="phone" label="Mobile Number" error={errors.phone}>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="017XX-XXXXXX" maxLength={20} className={inputClass} {...err("phone")} />
          </FormField>
          <FormField id="email" label="Email Address" hint="optional" error={errors.email}>
            <input id="email" name="email" type="email" autoComplete="email" placeholder="tariq@example.com" maxLength={120} className={inputClass} {...err("email")} />
          </FormField>
          <FormField id="area" label="Enclave / District" error={errors.area}>
            <Select
              id="area"
              name="area"
              placeholder="Select neighborhood"
              options={[...neighborhoods.map((n) => n.name), "Somewhere else in Dhaka"].map((v) => ({ value: v, label: v }))}
              onChange={() => setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== "area")))}
              className={inputClass}
              panelClassName="w-full"
              {...err("area")}
            />
          </FormField>
          <FormField id="type" label="Residence Type">
            <Select
              id="type"
              name="type"
              options={categories.filter((c) => c.id !== "all").map((c) => ({ value: c.label.replace(/s$/, ""), label: c.label.replace(/s$/, "") }))}
              className={inputClass}
              panelClassName="w-full"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="beds" label="Bedrooms">
              <Select id="beds" name="beds" defaultValue="3" options={[1, 2, 3, 4, 5, 6].map((b) => ({ value: String(b), label: `${b} Beds` }))} className={inputClass} panelClassName="w-full" />
            </FormField>
            <FormField id="rent" label="Target Rent (৳)" error={errors.rent}>
              <input id="rent" name="rent" type="number" inputMode="numeric" min={5000} step={1000} placeholder="85,000" className={inputClass} {...err("rent")} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="notes" label="Spatial Features & Remarks" hint="optional">
              <textarea id="notes" name="notes" rows={3} maxLength={1000} placeholder="Floor level, backup generator, dedicated parking, availability window..." className={inputClass} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <label className="flex items-start gap-3 text-xs text-[#586058] cursor-pointer">
              <input id="consent" name="consent" type="checkbox" className="mt-0.5 size-4 rounded border-[#E6E1D8] accent-[#191C19]" {...err("consent")} />
              <span>
                I agree to the{" "}
                <Link href="/terms" className="font-semibold text-[#191C19] underline underline-offset-2">
                  terms of representation
                </Link>{" "}
                and authorize Tolet Atelier to initiate confidential communication regarding this residence under our{" "}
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
            className="rounded-full bg-[#191C19] px-8 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs sm:col-span-2 sm:justify-self-start mt-2"
          >
            Submit Listing Request
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
