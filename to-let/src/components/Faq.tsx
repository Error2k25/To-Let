"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useState } from "react";

export function Faq({ items }: { items: [string, string][] }) {
  const [open, setOpen] = useState<number | null>(null);
  const base = useId();
  return (
    <ul className="border-t border-[#E6E1D8]">
      {items.map(([q, a], i) => {
        const isOpen = open === i;
        return (
          <li key={q} className="border-b border-[#E6E1D8]">
            <h3>
              <button
                onClick={() => setOpen(isOpen ? null : i)}
                aria-expanded={isOpen}
                aria-controls={`${base}-${i}`}
                className="flex w-full items-center justify-between gap-4 sm:gap-6 py-4 sm:py-5 text-left font-display text-base sm:text-lg font-normal text-[#191C19] hover:text-[#4E6051] transition-colors"
              >
                <span>{q}</span>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="grid size-7 shrink-0 place-items-center rounded-full border border-[#E6E1D8] bg-[#FAF8F5] text-[#191C19]"
                >
                  <Plus className="size-3.5" />
                </motion.span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`${base}-${i}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="max-w-[68ch] pb-5 text-xs sm:text-sm leading-relaxed text-[#586058]">{a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
