"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LayoutGrid, Map as MapIcon, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { bdt, categories, filterProperties, neighborhoods, properties, type Category, type Property } from "@/lib/data";
import { PropertyCard } from "./PropertyCard";
import { Select } from "./Select";

export function ExploreWorkspace() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<"list" | "map">("list");

  const q = params.get("q") ?? "";
  const rawType = params.get("type");
  const category: Category = categories.some((c) => c.id === rawType) ? (rawType as Category) : "all";
  const beds = Math.max(0, Number(params.get("beds")) || 0);
  const results = filterProperties(properties, { q, category, beds });

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value && value !== "all" && value !== "0") next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  return (
    <div className="px-4 pb-12 sm:pb-20 sm:px-8 xl:px-12">
      {/* Sticky architectural filter bar */}
      <div className="z-30 -mx-4 transition-[top] duration-300 lg:sticky lg:top-[var(--header-h)] flex flex-col gap-4 bg-[#FAF8F5]/90 border-b border-[#E6E1D8] px-4 py-3.5 backdrop-blur-md sm:-mx-8 sm:px-8 xl:-mx-12 xl:px-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none]">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => update("type", c.id)}
              className="relative min-h-9 shrink-0 rounded-full px-3.5 text-xs font-semibold tracking-wider uppercase transition-colors"
              aria-pressed={category === c.id}
            >
              {category === c.id && (
                <motion.span
                  layoutId="category-pill"
                  className="absolute inset-0 rounded-full bg-[#191C19]"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span className={`relative transition-colors ${category === c.id ? "text-[#FAF8F5]" : "text-[#586058] hover:text-[#191C19]"}`}>
                {c.label}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex min-h-10 flex-1 items-center gap-2 rounded-full border border-[#E6E1D8] bg-white px-3.5 sm:flex-none focus-within:border-[#191C19] transition-colors shadow-2xs">
            <Search className="size-3.5 text-[#889088]" />
            <input
              key={q}
              defaultValue={q}
              onKeyDown={(e) => e.key === "Enter" && update("q", e.currentTarget.value)}
              onBlur={(e) => e.currentTarget.value !== q && update("q", e.currentTarget.value)}
              placeholder="Filter by area or street..."
              aria-label="Filter area or home"
              className="w-full bg-transparent text-xs font-medium text-[#191C19] placeholder:text-[#889088] sm:w-44 outline-none"
            />
          </label>

          <Select
            aria-label="Minimum bedrooms"
            value={String(beds)}
            onChange={(v) => update("beds", v)}
            options={[{ value: "0", label: "Any bedrooms" }, ...[1, 2, 3, 4, 5].map((b) => ({ value: String(b), label: `${b}+ bed${b > 1 ? "s" : ""}` }))]}
            className="min-h-10 rounded-full border border-[#E6E1D8] bg-white px-3.5 text-xs font-medium text-[#191C19] hover:border-[#191C19] shadow-2xs"
            panelClassName="right-0 w-max min-w-[11rem]"
          />

          <div className="flex rounded-full border border-[#E6E1D8] bg-white p-0.5 shadow-2xs">
            {(["list", "map"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className="relative flex min-h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold uppercase tracking-wider"
                aria-pressed={view === v}
              >
                {view === v && (
                  <motion.span
                    layoutId="view-toggle"
                    className="absolute inset-0 rounded-full bg-[#191C19]"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className={`relative flex items-center gap-1.5 transition-colors ${view === v ? "text-[#FAF8F5]" : "text-[#586058] hover:text-[#191C19]"}`}>
                  {v === "list" ? <LayoutGrid className="size-3.5" /> : <MapIcon className="size-3.5" />}
                  {v}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="py-4 flex items-center justify-between">
        <p className="text-xs font-medium text-[#586058]">
          Showing <span className="font-semibold text-[#191C19]">{results.length}</span> {results.length === 1 ? "verified residence" : "verified residences"}
          {q && <span> matching &ldquo;{q}&rdquo;</span>}
        </p>
      </div>

      {results.length === 0 ? (
        <div className="rounded-3xl border border-[#E6E1D8] bg-white px-6 py-14 text-center max-w-xl mx-auto my-8 shadow-xs">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-2">
            NO RESIDENCES FOUND
          </span>
          <p className="font-display text-2xl sm:text-3xl text-[#191C19]">No matching spaces</p>
          <p className="mt-2 text-xs sm:text-sm text-[#586058] max-w-sm mx-auto">
            Try broadening your search criteria, clearing the bedroom filter, or exploring another enclave.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-block rounded-full bg-[#191C19] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all"
          >
            Clear All Filters
          </Link>
        </div>
      ) : view === "list" ? (
        <motion.div layout className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p) => (
              <motion.div
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <PropertyCard property={p} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <MapView results={results} />
      )}
    </div>
  );
}

function MapView({ results }: { results: Property[] }) {
  const [active, setActive] = useState(results[0]?.slug ?? "");
  const all = [...properties, ...neighborhoods];
  const lats = all.map((p) => p.lat);
  const lngs = all.map((p) => p.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const pos = (lat: number, lng: number) => ({
    left: `${8 + ((lng - minLng) / (maxLng - minLng)) * 84}%`,
    top: `${8 + ((maxLat - lat) / (maxLat - minLat)) * 84}%`,
  });
  const current = results.find((p) => p.slug === active) ?? results[0];

  return (
    <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-[#E6E1D8] bg-[#FAF8F5] sm:aspect-[4/3] lg:sticky lg:top-36 lg:aspect-auto lg:h-[66vh] shadow-xs">
        <svg className="absolute inset-0 size-full text-[#E6E1D8]" aria-hidden>
          <defs>
            <pattern id="arch-grid" width="48" height="48" patternUnits="userSpaceOnUse">
              <path d="M48 0H0V48" fill="none" stroke="currentColor" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#arch-grid)" />
          {/* Stylized Dhaka Gulshan lake water spine */}
          <path
            d="M-20 420 C 120 360, 180 300, 260 310 S 420 220, 520 180 S 700 80, 900 40"
            fill="none"
            stroke="#4E6051"
            strokeWidth="24"
            strokeLinecap="round"
            opacity="0.12"
          />
        </svg>

        {neighborhoods.map((n) => (
          <span
            key={n.name}
            className="absolute -translate-x-1/2 font-display text-lg sm:text-2xl font-normal text-[#191C19]/25 uppercase tracking-widest select-none pointer-events-none"
            style={pos(n.lat + 0.006, n.lng)}
          >
            {n.name}
          </span>
        ))}

        {results.map((p) => (
          <motion.button
            key={p.slug}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.1 + results.indexOf(p) * 0.04 }}
            onClick={() => setActive(p.slug)}
            onMouseEnter={() => setActive(p.slug)}
            style={pos(p.lat, p.lng)}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-all duration-300 shadow-sm ${
              p.slug === current?.slug
                ? "z-10 scale-110 bg-[#A46944] text-[#FAF8F5] border-[#A46944] shadow-md"
                : "bg-[#191C19] text-[#FAF8F5] border-[#E6E1D8] hover:bg-[#2B302B]"
            }`}
            aria-label={`${p.title}, ${bdt(p.rent)} per month`}
          >
            {bdt(p.rent / 1000)}k
          </motion.button>
        ))}

        {current && (
          <p className="absolute bottom-4 left-4 rounded-full border border-[#E6E1D8] bg-white/90 px-3.5 py-1 text-xs font-mono text-[#586058] backdrop-blur-md">
            {current.lat.toFixed(4)}° N, {current.lng.toFixed(4)}° E
          </p>
        )}
      </div>

      <div className="space-y-6">
        {current && (
          <AnimatePresence mode="wait">
            <motion.div
              key={current.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <PropertyCard property={current} />
            </motion.div>
          </AnimatePresence>
        )}

        <div className="rounded-2xl border border-[#E6E1D8] bg-white p-2">
          <ul className="divide-y divide-[#E6E1D8]">
            {results.map((p) => (
              <li key={p.slug}>
                <button
                  onClick={() => setActive(p.slug)}
                  className={`flex w-full items-center justify-between gap-4 px-3 py-2.5 rounded-xl text-left transition-colors text-xs sm:text-sm ${
                    p.slug === current?.slug ? "bg-[#FAF8F5] text-[#191C19] font-semibold" : "text-[#586058] hover:bg-[#FAF8F5] hover:text-[#191C19]"
                  }`}
                >
                  <span className="truncate">
                    {p.title} <span className="text-[11px] text-[#889088] ml-1">({p.neighborhood})</span>
                  </span>
                  <span className="font-semibold text-[#191C19] shrink-0">{bdt(p.rent)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
