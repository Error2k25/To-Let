"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Neighborhood } from "@/lib/data";

export function NeighborhoodIndex({ items }: { items: (Neighborhood & { count: number })[] }) {
  const [active, setActive] = useState(0);
  const n = items[active];

  return (
    <section className="bg-lagoon text-board">
      <div className="grid grid-cols-1 gap-6 sm:gap-8 px-4 py-6 sm:px-8 xl:px-12 sm:py-16 lg:grid-cols-[1.2fr_1fr] lg:items-center">
        <div>
          <h2 className="max-w-[30ch] text-base text-board/75">Pick the neighborhood first. Each one changes your commute, your evenings and your rent.</h2>
          <ul className="mt-5">
            {items.map((it, i) => (
              <li key={it.name} className="border-t border-board/20 last:border-b">
                <Link
                  href={`/neighborhoods/${it.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group flex items-baseline justify-between gap-4 py-2"
                >
                  <span className={`type-sign flex items-center gap-3 text-[clamp(2.4rem,5.5vw,4.5rem)] transition-[color,translate] duration-500 ease-out ${i === active ? "translate-x-2 text-board" : "text-board/35 group-hover:text-board/70"}`}>
                    {it.name}
                    {i === active && (
                      <motion.span layoutId="hood-arrow" className="text-accent" transition={{ type: "spring", stiffness: 400, damping: 30 }}>
                        <ArrowUpRight className="size-[0.6em]" strokeWidth={3} />
                      </motion.span>
                    )}
                  </span>
                  <span className="shrink-0 text-sm text-board/75">
                    {it.count} {it.count === 1 ? "home" : "homes"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative hidden aspect-[4/3] overflow-hidden rounded-[22px] lg:block">
          <AnimatePresence initial={false}>
            <motion.div key={n.name} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
              <Image src={n.image} alt={n.name} fill sizes="40vw" className="object-cover" />
            </motion.div>
          </AnimatePresence>
          <p className="absolute right-5 bottom-5 left-5 rounded-2xl bg-ink/55 p-4 text-board backdrop-blur-md">{n.tagline}</p>
        </div>
      </div>
    </section>
  );
}
