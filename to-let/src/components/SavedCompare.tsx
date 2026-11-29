"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { bdt, getProperty } from "@/lib/data";
import { useSaved, useTours } from "@/lib/storage";
import { Sign } from "./Sign";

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
      <div className="flex flex-col items-start gap-5 px-4 pt-5 sm:pt-10 pb-8 sm:pb-20 sm:px-8 xl:px-12">
        <Sign hung className="mt-6 sm:mt-12 -rotate-2">
          <p className="type-sign text-3xl sm:text-4xl">Nothing saved yet</p>
        </Sign>
        <p className="max-w-[44ch] text-muted">Tap the heart on any home and it will appear here, side by side, so you can compare rent, size and value.</p>
        <Link href="/explore" className="rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
          Browse homes
        </Link>
      </div>
    );

  const perSqft = (p: (typeof homes)[number]) => p.rent / p.sqft;
  const best = homes.reduce((a, b) => (perSqft(b) < perSqft(a) ? b : a));
  const rows: [string, (p: (typeof homes)[number]) => React.ReactNode][] = [
    ["Rent", (p) => <span className="font-bold text-accent-deep">{bdt(p.rent)}/mo</span>],
    ["Bedrooms", (p) => p.beds],
    ["Bathrooms", (p) => p.baths],
    ["Floor area", (p) => `${p.sqft.toLocaleString()} sq ft`],
    [
      "Rent per sq ft",
      (p) => (
        <span className="flex flex-wrap items-center gap-2">
          {bdt(perSqft(p))}
          {homes.length > 1 && p.slug === best.slug && <span className="rounded-full bg-lagoon px-2 py-0.5 text-sm font-semibold text-board">Best value</span>}
        </span>
      ),
    ],
    ["Neighborhood", (p) => p.neighborhood],
    ["Available from", (p) => fmtDate(p.available)],
    [
      "Your tour",
      (p) => {
        const t = tours.find((x) => x.slug === p.slug);
        return t ? `${fmtDate(t.date)}, ${t.time}` : <Link href={`/homes/${p.slug}`} className="font-semibold underline">Book a tour</Link>;
      },
    ],
  ];

  return (
    <div className="px-4 pb-7 sm:pb-16 sm:px-8 xl:px-12">
      <p className="mb-4 text-sm text-muted sm:hidden">Swipe sideways to compare.</p>
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th className="w-40 align-bottom" scope="col">
                <span className="sr-only">Detail</span>
              </th>
              <AnimatePresence initial={false}>
                {homes.map((p) => (
                  <motion.th key={p.slug} layout exit={{ opacity: 0, scale: 0.9 }} scope="col" className="min-w-[220px] pr-4 pb-4 align-top font-normal">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-surface">
                      <Image src={p.images[0]} alt="" fill sizes="300px" className="object-cover" />
                      <button
                        onClick={() => toggle(p.slug)}
                        aria-label={`Remove ${p.title}`}
                        className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-board/90 hover:bg-board"
                      >
                        <Heart className="size-4 fill-accent text-accent" />
                      </button>
                    </div>
                    <Link href={`/homes/${p.slug}`} className="mt-2 block font-bold hover:underline">
                      {p.title}
                    </Link>
                  </motion.th>
                ))}
              </AnimatePresence>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, cell]) => (
              <tr key={label}>
                <th scope="row" className="border-t border-line py-3 pr-4 text-sm font-semibold text-muted">
                  {label}
                </th>
                {homes.map((p) => (
                  <td key={p.slug} className="border-t border-line py-3 pr-4">
                    {cell(p)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
