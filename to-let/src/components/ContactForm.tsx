"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { useState } from "react";
import { useStored } from "@/lib/storage";
import { isBdMobile, isEmail, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { Select } from "./Select";

type Message = Record<string, string> & { sentAt: string };
const NO_MESSAGES: Message[] = [];

const rules = {
  name: (v: string) => (v.length < 2 ? "Enter your name." : null),
  reply: (v: string) => (isBdMobile(v) || isEmail(v) ? null : "Enter a mobile number (01XXX-XXXXXX) or an email address."),
  message: (v: string) => (v.length < 10 ? "Write a little more so we can help (at least 10 characters)." : null),
};

export function ContactForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState<Message | null>(null);
  const [, setMessages] = useStored("tolet:messages", NO_MESSAGES);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const values = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).slice(0, 2000)]));
    const found = validate(values, rules);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    const msg = { ...values, sentAt: new Date().toISOString() };
    setMessages((all) => [...all, msg]);
    setSent(msg);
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
            <CheckCircle className="size-3.5" /> Dispatch Transmitted
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
            Thank you, {sent.name.split(" ")[0]}.
          </h3>
          <p className="max-w-[48ch] text-xs sm:text-sm text-[#586058] leading-relaxed">
            Our residential concierge will review your inquiry and respond to <strong className="text-[#191C19]">{sent.reply}</strong> within one business day.
          </p>
          <p className="text-[11px] text-[#889088] font-mono">
            Demo notice: Message logged in local browser storage.
          </p>
          <button
            onClick={() => setSent(null)}
            className="rounded-full border border-[#E6E1D8] bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#191C19] hover:border-[#191C19] transition-all"
          >
            Transmit Another Message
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
          <FormField id="name" label="Your Name" error={errors.name}>
            <input id="name" name="name" autoComplete="name" maxLength={80} placeholder="e.g. Navid Chowdhury" className={inputClass} {...err("name")} />
          </FormField>
          <FormField id="reply" label="Mobile or Email" hint="for our reply" error={errors.reply}>
            <input id="reply" name="reply" autoComplete="email" maxLength={120} placeholder="navid@example.com or 017XX-XXXXXX" className={inputClass} {...err("reply")} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField id="topic" label="Nature of Inquiry">
              <Select
                id="topic"
                name="topic"
                options={["Renting a curated residence", "A booked private viewing", "Owner portfolio listing", "Corporate leasing & embassies", "General inquiry"].map((v) => ({ value: v, label: v }))}
                className={inputClass}
                panelClassName="w-full"
              />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="message" label="Message" error={errors.message}>
              <textarea id="message" name="message" rows={5} maxLength={2000} placeholder="Provide details regarding your timeline, specific property inquiries, or requirements..." className={inputClass} {...err("message")} />
            </FormField>
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#191C19] px-8 py-3.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs sm:col-span-2 sm:justify-self-start mt-2"
          >
            Transmit Message
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
