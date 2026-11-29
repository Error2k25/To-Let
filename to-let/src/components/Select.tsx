"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { useId, useState } from "react";

export type SelectOption = { value: string; label: string };

/**
 * Sign-styled replacement for <select>: a combobox button + listbox (WAI-ARIA select-only pattern).
 * Writes a hidden input when `name` is set, so it works inside plain forms and FormData.
 */
export function Select({
  options,
  value: controlled,
  defaultValue,
  onChange,
  name,
  id,
  placeholder,
  className = "",
  panelClassName = "left-0 w-full",
  ...aria
}: {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  placeholder?: string;
  /** Trigger look; the chevron and layout are added here. */
  className?: string;
  /** Position/width of the open list. */
  panelClassName?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const listId = useId();
  const [own, setOwn] = useState(defaultValue ?? (placeholder ? "" : options[0].value));
  const value = controlled ?? own;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = options.findIndex((o) => o.value === value);

  function show() {
    setActive(Math.max(0, selected));
    setOpen(true);
  }
  function pick(i: number) {
    setOwn(options[i].value);
    onChange?.(options[i].value);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const n = options.length;
    const next = { ArrowDown: (active + 1) % n, ArrowUp: (active - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      setActive(next);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation(); // close the list, not the surrounding modal
      setOpen(false);
    } else if (e.key === "Tab") setOpen(false);
  }

  return (
    <div className="relative" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        {...aria}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-2 text-left ${className}`}
      >
        <span className={`truncate ${selected < 0 ? "text-muted" : ""}`}>{selected < 0 ? placeholder : options[selected].label}</span>
        <ChevronDown aria-hidden className={`size-5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label={aria["aria-label"]}
            aria-labelledby={aria["aria-labelledby"]}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className={`absolute top-full z-40 mt-2 max-h-[min(20rem,60dvh)] origin-top overflow-y-auto rounded-[20px] border-2 border-ink bg-board p-1.5 text-ink shadow-[5px_5px_0_var(--ink)] ${panelClassName}`}
          >
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === selected}
                // Keep focus on the button so blur doesn't close the list before the click lands.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(i)}
                onMouseEnter={() => setActive(i)}
                className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-[14px] px-3 text-base sm:gap-3 sm:px-4 ${i === active ? "bg-surface" : ""} ${i === selected ? "font-bold" : "font-normal"}`}
              >
                <span className="flex-1">{o.label}</span>
                {i === selected && <Check aria-hidden className="size-5" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
