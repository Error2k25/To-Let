"use client";

import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { categories, filterProperties, neighborhoods, properties, type Category } from "@/lib/data";
import { Select, type SelectOption } from "./Select";

const typeOpts: SelectOption[] = categories.map((c) => ({ value: c.id, label: c.label }));
const bedOpts: SelectOption[] = [
  { value: "0", label: "Any number" },
  ...[1, 2, 3, 4, 5].map((b) => ({ value: String(b), label: `${b}+ bedroom${b > 1 ? "s" : ""}` })),
];

// The focusable element fills the whole field, so the global focus ring follows the pill shape.
const fieldBox = "relative flex-1 min-w-0";
const fieldHit =
  "h-14 w-full rounded-[16px] px-4 sm:h-[68px] sm:px-5 text-left transition-colors hover:bg-surface focus-visible:bg-surface sm:rounded-full";
const labelText = "pointer-events-none absolute top-2 left-4 text-sm sm:top-3 sm:left-5 font-bold text-ink";
const divider = "col-span-2 mx-4 h-px bg-line sm:mx-0 sm:h-8 sm:w-px";

function Dropdown({ label, options, value, onChange }: { label: string; options: SelectOption[]; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className={fieldBox}>
      <span id={id} className={labelText}>
        {label}
      </span>
      <Select
        aria-labelledby={id}
        options={options}
        value={value}
        onChange={onChange}
        className={`${fieldHit} items-end pb-2 text-base text-ink aria-expanded:bg-surface sm:pb-2.5`}
        panelClassName="left-0 w-full sm:w-max sm:min-w-[15rem]"
      />
    </div>
  );
}

export function SearchPill() {
  const router = useRouter();
  const whereId = useId();
  const whereRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [beds, setBeds] = useState("0");
  // Same filter as /explore, so the button's number matches the results page.
  const count = filterProperties(properties, { q, category: type as Category, beds: Number(beds) }).length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (type !== "all") params.set("type", type);
    if (beds !== "0") params.set("beds", beds);
    router.push(`/explore${params.size ? `?${params}` : ""}`);
  }

  return (
    <div>
      <form
        onSubmit={submit}
        role="search"
        aria-label="Find a home"
        className="relative z-20 grid w-full max-w-2xl grid-cols-2 rounded-[22px] border-2 border-ink bg-board p-1.5 shadow-[5px_5px_0_var(--ink)] sm:flex sm:p-2 sm:shadow-[6px_6px_0_var(--ink)] sm:items-center sm:rounded-full"
      >
        <div className={`${fieldBox} col-span-2`}>
          <label htmlFor={whereId} className={labelText}>
            Where
          </label>
          <input
            ref={whereRef}
            id={whereId}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Area or street name"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQ("")}
            className={`${fieldHit} block pt-6 text-base text-ink sm:pt-7 placeholder:text-muted ${q ? "pr-14" : ""}`}
          />
          {q && (
            <button
              type="button"
              aria-label="Clear area"
              onClick={() => {
                setQ("");
                whereRef.current?.focus();
              }}
              className="absolute top-1/2 right-2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-board hover:text-ink"
            >
              <X aria-hidden className="size-5" />
            </button>
          )}
        </div>
        <span aria-hidden className={divider} />
        <Dropdown label="Type" options={typeOpts} value={type} onChange={setType} />
        <span aria-hidden className={`${divider} hidden sm:block`} />
        <Dropdown label="Bedrooms" options={bedOpts} value={beds} onChange={setBeds} />
        <button
          type="submit"
          className="group/s col-span-2 mt-1.5 flex min-h-12 shrink-0 sm:min-h-14 items-center justify-center gap-2 rounded-full bg-accent px-7 text-base font-bold text-ink hover:bg-ink hover:text-board sm:mt-0 sm:ml-1"
        >
          <Search aria-hidden className="size-5 transition-transform duration-300 group-hover/s:-rotate-12 group-hover/s:scale-110" />
          <span>
            Show{" "}
            <motion.span key={count} initial={{ scale: 1.35 }} animate={{ scale: 1 }} className="inline-block tabular-nums">
              {count}
            </motion.span>{" "}
            {count === 1 ? "home" : "homes"}
          </span>
        </button>
      </form>

      <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0">
        <span className="mr-1 shrink-0 text-sm font-semibold text-muted">Popular areas</span>
        {neighborhoods.map((n) => {
          const on = q.trim().toLowerCase() === n.name.toLowerCase();
          return (
            <button
              key={n.slug}
              type="button"
              aria-pressed={on}
              onClick={() => setQ(on ? "" : n.name)}
              className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-sm font-semibold ${on ? "border-ink bg-ink text-board" : "border-line text-ink hover:border-ink"}`}
            >
              {n.name}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {count} {count === 1 ? "home matches" : "homes match"}
      </p>
      {count === 0 && <p className="mt-3 text-sm text-accent-deep">No homes match yet. Try another area or fewer bedrooms.</p>}
    </div>
  );
}
