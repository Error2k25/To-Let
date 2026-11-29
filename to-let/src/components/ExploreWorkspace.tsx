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

  // URL is the single source of truth, so filtered views are shareable.
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value && value !== "all" && value !== "0") next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  }

  return (
    <div className="px-4 pb-7 sm:pb-16 sm:px-8 xl:px-12">
      <div className="z-30 -mx-4 transition-[top] duration-300 lg:sticky lg:top-[var(--header-h)] flex flex-col gap-4 bg-bg/90 px-4 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 xl:-mx-12 xl:px-12 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {categories.map((c) => (
            <button key={c.id} onClick={() => update("type", c.id)} className="relative min-h-11 shrink-0 rounded-full px-4 text-[15px] font-semibold" aria-pressed={category === c.id}>
              {category === c.id && <motion.span layoutId="category-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
              <span className={`relative transition-colors ${category === c.id ? "text-board" : "text-muted hover:text-ink"}`}>{c.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="ring-within flex min-h-11 flex-1 items-center gap-2 rounded-full border-2 border-ink bg-board px-4 sm:flex-none">
            <Search className="size-4 text-muted" />
            <input
              key={q}
              defaultValue={q}
              onKeyDown={(e) => e.key === "Enter" && update("q", e.currentTarget.value)}
              onBlur={(e) => e.currentTarget.value !== q && update("q", e.currentTarget.value)}
              placeholder="Search area or home"
              aria-label="Search area or home"
              className="w-full bg-transparent text-base sm:w-48"
            />
          </label>
          <Select
            aria-label="Minimum bedrooms"
            value={String(beds)}
            onChange={(v) => update("beds", v)}
            options={[{ value: "0", label: "Any beds" }, ...[1, 2, 3, 4, 5].map((b) => ({ value: String(b), label: `${b}+ beds` }))]}
            className="min-h-11 rounded-full border-2 border-ink bg-board px-4 text-base font-semibold hover:bg-surface"
            panelClassName="right-0 w-max min-w-[11rem]"
          />
          <div className="flex rounded-full bg-surface p-1">
            {(["list", "map"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className="relative flex min-h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold capitalize" aria-pressed={view === v}>
                {view === v && <motion.span layoutId="view-toggle" className="absolute inset-0 rounded-full bg-board shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="relative flex items-center gap-1.5">
                  {v === "list" ? <LayoutGrid className="size-4" /> : <MapIcon className="size-4" />}
                  {v}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="py-4 text-sm text-muted">
        {results.length} {results.length === 1 ? "home" : "homes"}
        {q && ` matching “${q}”`}
      </p>

      {results.length === 0 ? (
        <div className="rounded-[28px] bg-surface px-4 sm:px-6 py-6 sm:py-12 text-center">
          <p className="type-sign text-5xl sm:text-6xl">No homes match that.</p>
          <p className="mt-3 text-muted">Try a different neighborhood or fewer bedrooms.</p>
          <Link href="/explore" className="mt-4 sm:mt-6 inline-block rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
            Clear filters
          </Link>
        </div>
      ) : view === "list" ? (
        <motion.div layout className="grid grid-cols-1 gap-x-5 gap-y-4 sm:gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout" initial={false}>
            {results.map((p) => (
              <motion.div key={p.slug} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.3 }}>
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

// shortcut: hand-drawn SVG plot instead of a tile map; swap for MapLibre if real streets are needed.
function MapView({ results }: { results: Property[] }) {
  const [active, setActive] = useState(results[0].slug);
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
      <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-surface sm:aspect-[4/3] lg:sticky lg:top-36 lg:aspect-auto lg:h-[64vh]">
        <svg className="absolute inset-0 size-full text-line" aria-hidden>
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path d="M-20 420 C 120 360, 180 300, 260 310 S 420 220, 520 180 S 700 80, 900 40" fill="none" stroke="var(--lagoon)" strokeWidth="28" strokeLinecap="round" opacity="0.18" />
        </svg>

        {neighborhoods.map((n) => (
          <span key={n.name} className="absolute -translate-x-1/2 type-sign text-xl text-ink/25 sm:text-4xl" style={pos(n.lat + 0.006, n.lng)}>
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
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-[4px] border-2 border-ink px-2 py-0.5 text-sm font-bold whitespace-nowrap transition-all duration-300 ${
              p.slug === current.slug ? "z-10 scale-110 -rotate-3 bg-accent text-ink shadow-[3px_3px_0_var(--ink)]" : "bg-board text-ink hover:bg-ink hover:text-board"
            }`}
            aria-label={`${p.title}, ${bdt(p.rent)} per month`}
          >
            {bdt(p.rent / 1000)}k
          </motion.button>
        ))}

        <p className="absolute bottom-4 left-4 rounded-full bg-board/85 px-3 py-1 text-sm text-muted backdrop-blur">
          {current.lat.toFixed(4)}° N, {current.lng.toFixed(4)}° E
        </p>
      </div>

      <div className="space-y-4 sm:space-y-6">
        <AnimatePresence mode="wait">
          <motion.div key={current.slug} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <PropertyCard property={current} />
          </motion.div>
        </AnimatePresence>
        <ul className="divide-y divide-line border-t border-line">
          {results.map((p) => (
            <li key={p.slug}>
              <button onClick={() => setActive(p.slug)} className={`flex w-full items-center justify-between gap-4 py-3 text-left ${p.slug === current.slug ? "text-accent-deep" : "hover:text-accent-deep"}`}>
                <span>
                  {p.title} <span className="ml-2 text-muted">{p.neighborhood}</span>
                </span>
                <span className="font-semibold">{bdt(p.rent)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
