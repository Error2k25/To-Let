"use client";

import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useRef, useState } from "react";
import { categories, filterProperties, neighborhoods, properties, type Category } from "@/lib/data";
import { Select, type SelectOption } from "./Select";

const typeOpts: SelectOption[] = categories.map((c) => ({ value: c.id, label: c.label }));
const bedOpts: SelectOption[] = [
  { value: "0", label: "Any bedrooms" },
  ...[1, 2, 3, 4, 5].map((b) => ({ value: String(b), label: `${b}+ bed${b > 1 ? "s" : ""}` })),
];

const divider = "col-span-2 mx-3 h-px bg-[#E6E1D8] sm:mx-0 sm:h-8 sm:w-px";

function Dropdown({ label, options, value, onChange }: { label: string; options: SelectOption[]; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="relative flex-1 min-w-0 px-3 py-1.5 sm:px-4">
      <span id={id} className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088] mb-0.5">
        {label}
      </span>
      <Select
        aria-labelledby={id}
        options={options}
        value={value}
        onChange={onChange}
        className="w-full text-xs sm:text-sm font-medium text-[#191C19] outline-none"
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
        className="relative z-20 grid w-full max-w-3xl grid-cols-2 rounded-2xl border border-[#E6E1D8] bg-white p-2 shadow-[0_12px_36px_rgba(25,28,25,0.06)] sm:flex sm:items-center sm:rounded-full sm:p-2 sm:shadow-[0_16px_40px_rgba(25,28,25,0.08)]"
      >
        <div className="relative flex-1 min-w-0 col-span-2 px-3 py-1.5 sm:px-4">
          <label htmlFor={whereId} className="block text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088] mb-0.5">
            Location
          </label>
          <input
            ref={whereRef}
            id={whereId}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Neighborhood or address..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQ("")}
            className="w-full bg-transparent text-xs sm:text-sm font-medium text-[#191C19] placeholder:text-[#889088] outline-none"
          />
          {q && (
            <button
              type="button"
              aria-label="Clear area"
              onClick={() => {
                setQ("");
                whereRef.current?.focus();
              }}
              className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[#889088] hover:bg-[#FAF8F5] hover:text-[#191C19]"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>
        <span aria-hidden className={divider} />
        <Dropdown label="Property Type" options={typeOpts} value={type} onChange={setType} />
        <span aria-hidden className={`${divider} hidden sm:block`} />
        <Dropdown label="Bedrooms" options={bedOpts} value={beds} onChange={setBeds} />
        <button
          type="submit"
          className="group/s col-span-2 mt-2 sm:mt-0 sm:ml-2 flex min-h-11 sm:min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#191C19] px-6 text-xs font-semibold tracking-wider text-[#FAF8F5] uppercase hover:bg-[#2B302B] active:scale-[0.98] transition-all duration-300 shadow-xs"
        >
          <Search aria-hidden className="size-4 text-[#DCD6CA] transition-transform duration-300 group-hover/s:scale-110" />
          <span>
            Explore{" "}
            <motion.span key={count} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="inline-block tabular-nums">
              {count}
            </motion.span>{" "}
            {count === 1 ? "Space" : "Spaces"}
          </span>
        </button>
      </form>

      <div className="-mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0">
        <span className="mr-1 shrink-0 text-xs font-medium text-[#889088]">Popular:</span>
        {neighborhoods.map((n) => {
          const on = q.trim().toLowerCase() === n.name.toLowerCase();
          return (
            <button
              key={n.slug}
              type="button"
              aria-pressed={on}
              onClick={() => setQ(on ? "" : n.name)}
              className={`min-h-8 shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                on ? "border-[#191C19] bg-[#191C19] text-[#FAF8F5]" : "border-[#E6E1D8] bg-white text-[#586058] hover:border-[#191C19] hover:text-[#191C19]"
              }`}
            >
              {n.name}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">
        {count} {count === 1 ? "home matches" : "homes match"}
      </p>
      {count === 0 && <p className="mt-3 text-xs text-[#A46944]">No residences match your criteria. Try another neighborhood or fewer bedrooms.</p>}
    </div>
  );
}
