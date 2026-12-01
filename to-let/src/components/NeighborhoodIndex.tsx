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
    <section className="bg-[#191C19] text-[#FAF8F5]">
      <div className="px-4 py-12 sm:px-8 sm:py-20 xl:px-12">
        <div className="mb-8 sm:mb-12 max-w-2xl">
          <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-[#889088] block mb-2">
            DHAKA ENCLAVES & SANCTUARIES
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#FAF8F5]">
            Explore by neighborhood.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#889088]">
            Each enclave offers distinct rhythms, architectural characters, lakefront promenades, and diplomatic security. Choose your atmosphere.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {items.map((it, i) => (
                <li key={it.name}>
                  <Link
                    href={`/neighborhoods/${it.slug}`}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="group flex items-center justify-between gap-4 py-4 sm:py-5 transition-all duration-300"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-[#889088] tabular-nums">
                        0{i + 1}
                      </span>
                      <span
                        className={`font-display text-2xl sm:text-3xl md:text-4xl font-normal transition-all duration-300 flex items-center gap-3 ${
                          i === active
                            ? "translate-x-2 text-[#FAF8F5]"
                            : "text-[#889088] group-hover:text-[#FAF8F5] group-hover:translate-x-1"
                        }`}
                      >
                        {it.name}
                        {i === active && (
                          <motion.span
                            layoutId="hood-arrow"
                            className="text-[#DCD6CA]"
                            transition={{ type: "spring", stiffness: 400, damping: 30 }}
                          >
                            <ArrowUpRight className="size-5" />
                          </motion.span>
                        )}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-full border border-white/15 px-3 py-1 text-xs text-[#889088] group-hover:border-white/30 group-hover:text-[#FAF8F5] transition-colors tabular-nums">
                      {it.count} {it.count === 1 ? "space" : "spaces"}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative hidden aspect-[4/3] overflow-hidden rounded-2xl sm:rounded-3xl border border-white/15 shadow-2xl lg:block bg-[#242824]">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={n.name}
                className="absolute inset-0 gpu-accel"
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={n.image}
                  alt={n.name}
                  fill
                  sizes="40vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute inset-x-4 bottom-4 rounded-xl border border-white/20 bg-[#191C19]/80 p-4 text-[#FAF8F5] backdrop-blur-md">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#DCD6CA]">
                  {n.name} ENCLAVE
                </span>
                <span className="text-xs text-[#889088]">{n.count} curated residences</span>
              </div>
              <p className="text-xs text-[#DCD6CA] leading-relaxed line-clamp-2">{n.tagline}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
