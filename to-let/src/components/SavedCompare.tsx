"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarCheck, Heart, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { bdt, getProperty } from "@/lib/data";
import { useSaved, useTours } from "@/lib/storage";

const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

export function SavedCompare() {
  const { saved, toggle } = useSaved();
  const [tours] = useTours();
  const homes = saved.map(getProperty).filter((p) => p !== undefined);

  if (homes.length === 0)
    return (
      <div className="px-4 pt-4 pb-12 sm:pb-20 sm:px-8 xl:px-12">
        <div className="rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-8 sm:p-14 text-center max-w-xl mx-auto my-6 shadow-xs">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            WISHLIST DOSSIER
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
            Nothing saved yet
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm text-[#586058] leading-relaxed max-w-md mx-auto">
            Tap the heart icon on any residence to curate your personal comparison dossier. Compare rental pricing, spatial floor areas, and enclave specifications side by side.
          </p>
          <div className="mt-6">
            <Link
              href="/explore"
              className="inline-block rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
            >
              Explore Residences
            </Link>
          </div>
        </div>
      </div>
    );

  const perSqft = (p: (typeof homes)[number]) => p.rent / p.sqft;
  const best = homes.reduce((a, b) => (perSqft(b) < perSqft(a) ? b : a));
  const rows: [string, (p: (typeof homes)[number]) => React.ReactNode][] = [
    ["Monthly Rent", (p) => <span className="font-display text-base sm:text-lg font-medium text-[#191C19] tabular-nums">{bdt(p.rent)}</span>],
    ["Bedrooms", (p) => <span className="text-xs sm:text-sm font-medium text-[#191C19]">{p.beds} Suites</span>],
    ["Bathrooms", (p) => <span className="text-xs sm:text-sm font-medium text-[#191C19]">{p.baths} Baths</span>],
    ["Floor Area", (p) => <span className="text-xs sm:text-sm font-medium text-[#191C19] tabular-nums">{p.sqft.toLocaleString()} sq ft</span>],
    [
      "Rate Per Sq Ft",
      (p) => (
        <span className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#191C19]">
          <span className="tabular-nums">{bdt(perSqft(p))}</span>
          {homes.length > 1 && p.slug === best.slug && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#4E6051]/10 border border-[#4E6051]/20 px-2 py-0.5 text-[9px] font-semibold tracking-wider uppercase text-[#4E6051]">
              <Sparkles className="size-2.5" /> Best Value
            </span>
          )}
        </span>
      ),
    ],
    ["Enclave", (p) => <span className="text-xs sm:text-sm font-medium text-[#191C19]">{p.neighborhood}</span>],
    ["Occupancy Date", (p) => <span className="text-xs sm:text-sm font-medium text-[#586058]">{fmtDate(p.available)}</span>],
    [
      "Private Tour",
      (p) => {
        const t = tours.find((x) => x.slug === p.slug);
        return t ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4E6051]">
            <CalendarCheck className="size-3.5" /> {fmtDate(t.date)}, {t.time}
          </span>
        ) : (
          <Link
            href={`/homes/${p.slug}`}
            className="text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:text-[#4E6051] underline underline-offset-4 transition-colors"
          >
            Schedule Tour
          </Link>
        );
      },
    ],
  ];

  return (
    <div className="px-4 pb-12 sm:pb-20 sm:px-8 xl:px-12">
      <p className="mb-3 text-[11px] text-[#889088] tracking-wider uppercase sm:hidden">
        Swipe sideways to compare all columns &rarr;
      </p>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="min-w-[640px] rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white overflow-hidden shadow-xs">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E6E1D8] bg-[#FAF8F5]/50">
                <th className="w-44 p-4 sm:p-5 align-bottom text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088]" scope="col">
                  SPECIFICATION
                </th>
                <AnimatePresence initial={false}>
                  {homes.map((p) => (
                    <motion.th
                      key={p.slug}
                      layout
                      exit={{ opacity: 0, scale: 0.9 }}
                      scope="col"
                      className="min-w-[220px] p-4 sm:p-5 align-top font-normal border-l border-[#E6E1D8]"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#E6E1D8] bg-[#EBE5DC]">
                        <Image src={p.images[0]} alt="" fill sizes="300px" className="object-cover" />
                        <button
                          onClick={() => toggle(p.slug)}
                          aria-label={`Remove ${p.title}`}
                          className="absolute top-2 right-2 grid size-8 place-items-center rounded-full bg-white/90 text-[#A46944] hover:bg-white shadow-xs transition-transform hover:scale-110"
                        >
                          <Heart className="size-3.5 fill-[#A46944] text-[#A46944]" />
                        </button>
                      </div>
                      <Link
                        href={`/homes/${p.slug}`}
                        className="mt-3 block font-display text-sm sm:text-base font-normal text-[#191C19] hover:text-[#4E6051] transition-colors leading-snug truncate"
                      >
                        {p.title}
                      </Link>
                    </motion.th>
                  ))}
                </AnimatePresence>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E1D8]">
              {rows.map(([label, cell]) => (
                <tr key={label} className="hover:bg-[#FAF8F5]/30 transition-colors">
                  <th scope="row" className="p-4 sm:p-5 text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088] bg-[#FAF8F5]/30">
                    {label}
                  </th>
                  {homes.map((p) => (
                    <td key={p.slug} className="p-4 sm:p-5 border-l border-[#E6E1D8]">
                      {cell(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
