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
  title: (v: string) => (v && v.length >= 3 ? null : "Enter a listing title (min 3 chars)."),
  address: (v: string) => (v && v.length >= 3 ? null : "Enter the property address."),
  city: (v: string) => (v && v.length >= 2 ? null : "Enter the city."),
  rentAmount: (v: string) => (Number(v) >= 5000 && Number(v) <= 2000000 ? null : "Enter a monthly rent between ৳5,000 and ৳20,00,000."),
  youtubeUrl: (v: string) => {
    if (!v) return null;
    try { new URL(v); return null; } catch { return "Enter a valid YouTube URL."; }
  },
  consent: (v: string) => (v === "on" ? null : "You need to agree before we can contact you."),
};

export function ListHomeForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Request | null>(null);
  const [, setRequests] = useStored("tolet:list-requests", NO_REQUESTS);
  const [submitting, setSubmitting] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);

    const title = formData.get("title");
    const description = formData.get("description");
    const propertyType = formData.get("propertyType") || "APARTMENT";
    const address = formData.get("address");
    const city = formData.get("city");
    const rentAmount = formData.get("rentAmount");
    const bedrooms = formData.get("bedrooms");
    const bathrooms = formData.get("bathrooms");
    const youtubeUrl = formData.get("youtubeUrl");

    const fd = (k: string) => String(formData.get(k) ?? "");
    const found = validate(
      {
        name: fd("name"),
        phone: fd("phone"),
        email: fd("email"),
        area: fd("area"),
        title: fd("title"),
        address: fd("address"),
        city: fd("city"),
        rentAmount: fd("rentAmount"),
        youtubeUrl: fd("youtubeUrl"),
        consent: fd("consent"),
      },
      rules,
    );
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }

    const imageInputs = form.querySelectorAll('input[name="images"]');
    imageInputs.forEach((input) => {
      const files = (input as HTMLInputElement).files;
      if (files) {
        for (let i = 0; i < files.length; i++) {
          formData.append("images", files[i]);
        }
      }
    });
    const singleImageInput = form.querySelector('input[name="singleImage"]');
    const singleFiles = (singleImageInput as HTMLInputElement)?.files;
    if (singleFiles) {
      for (let i = 0; i < singleFiles.length; i++) {
        formData.append("singleImage", singleFiles[i]);
      }
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/listings", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: "Upload failed" }));
        throw new Error(err.message || "Upload failed");
      }

      const req = { sentAt: new Date().toISOString() };
      setRequests((all) => [...all, req]);
      setSent(req);
    } catch (err: any) {
      alert(err.message || "Failed to submit listing. Please try again.");
    } finally {
      setSubmitting(false);
    }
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
            <FormField id="title" label="Listing Title" error={errors.title}>
              <input id="title" name="title" maxLength={200} placeholder="e.g. 3BR Flat in Gulshan" className={inputClass} {...err("title")} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="description" label="Description" hint="optional">
              <textarea id="description" name="description" rows={3} maxLength={1000} placeholder="Tell us about the residence..." className={inputClass} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="address" label="Address" error={errors.address}>
              <input id="address" name="address" maxLength={200} placeholder="e.g. House 12, Road 4, Gulshan-1" className={inputClass} {...err("address")} />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="city" label="City" error={errors.city}>
              <input id="city" name="city" maxLength={100} placeholder="e.g. Dhaka" className={inputClass} {...err("city")} />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="rentAmount" label="Monthly Rent (৳)" error={errors.rentAmount}>
              <input id="rentAmount" name="rentAmount" type="number" inputMode="numeric" min={5000} step={1000} placeholder="85,000" className={inputClass} {...err("rentAmount")} />
            </FormField>
            <FormField id="bathrooms" label="Bathrooms">
              <Select id="bathrooms" name="bathrooms" defaultValue="2" options={[1, 2, 3, 4].map((b) => ({ value: String(b), label: `${b} Baths` }))} className={inputClass} panelClassName="w-full" />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="images" label="Property Photos (multiple)">
              <input id="images" name="images" type="file" accept="image/*" multiple className="block w-full text-sm text-[#586058] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FAF8F5] file:text-[#191C19] hover:file:bg-[#E6E1D8]" {...err("images")} />
              <p className="text-[10px] text-[#889088] mt-1">Select multiple photos of the residence.</p>
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="singleImage" label="Featured / Cover Photo">
              <input id="singleImage" name="singleImage" type="file" accept="image/*" className="block w-full text-sm text-[#586058] file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#FAF8F5] file:text-[#191C19] hover:file:bg-[#E6E1D8]" {...err("singleImage")} />
              <p className="text-[10px] text-[#889088] mt-1">One cover image shown first on the listing card.</p>
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="youtubeUrl" label="YouTube Video Link" hint="optional" error={errors.youtubeUrl}>
              <input id="youtubeUrl" name="youtubeUrl" type="url" placeholder="https://youtu.be/..." maxLength={500} className={inputClass} {...err("youtubeUrl")} />
              <p className="text-[10px] text-[#889088] mt-1">Paste a YouTube link for a virtual tour.</p>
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
