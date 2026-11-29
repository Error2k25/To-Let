"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useStored } from "@/lib/storage";
import { isBdMobile, isEmail, validate } from "@/lib/validate";
import { clearOnEdit, FormField, inputClass } from "./FormField";
import { Sign } from "./Sign";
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
        <motion.div key="sent" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start gap-5 rounded-[22px] bg-board p-6 sm:p-8">
          <motion.div initial={{ scale: 2.2, rotate: -16, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}>
            <Sign>
              <p className="type-sign text-4xl sm:text-5xl">Message sent</p>
            </Sign>
          </motion.div>
          <p className="text-base sm:text-lg">Thanks, {sent.name.split(" ")[0]}. We&rsquo;ll reply to {sent.reply} within one working day.</p>
          <p className="text-sm text-muted">This is a demo: your message is saved on this device only.</p>
          <button onClick={() => setSent(null)} className="rounded-full border-2 border-ink px-5 py-2.5 font-semibold hover:bg-ink hover:text-board">
            Send another message
          </button>
        </motion.div>
      ) : (
        <motion.form key="form" exit={{ opacity: 0 }} onSubmit={submit} noValidate onChange={clearOnEdit(setErrors)} className="grid grid-cols-1 gap-5 rounded-[22px] bg-board p-4 sm:grid-cols-2 sm:p-8">
          <FormField id="name" label="Your name" error={errors.name}>
            <input id="name" name="name" autoComplete="name" maxLength={80} className={inputClass} {...err("name")} />
          </FormField>
          <FormField id="reply" label="Mobile or email" hint="so we can reply" error={errors.reply}>
            <input id="reply" name="reply" autoComplete="email" maxLength={120} className={inputClass} {...err("reply")} />
          </FormField>
          <div className="sm:col-span-2">
            <FormField id="topic" label="What's it about?">
              <Select
                id="topic"
                name="topic"
                options={["Renting a home", "A tour I’ve booked", "Listing my home", "Something else"].map((v) => ({ value: v, label: v }))}
                className={inputClass}
              />
            </FormField>
          </div>
          <div className="sm:col-span-2">
            <FormField id="message" label="Message" error={errors.message}>
              <textarea id="message" name="message" rows={5} maxLength={2000} className={inputClass} {...err("message")} />
            </FormField>
          </div>
          <button type="submit" className="rounded-full bg-accent px-4 py-4 font-bold text-ink hover:bg-ink hover:text-board sm:col-span-2 sm:justify-self-start sm:px-10">
            Send message
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
