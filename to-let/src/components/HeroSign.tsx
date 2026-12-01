"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { bdt, type Property } from "@/lib/data";
import { Sign } from "./Sign";

/** Architectural hero visual inspired by Northline Atelier.
 * Flipping homes smoothly glides photography and swings the suspended plaque.
 */
export function HeroSign({ homes }: { homes: Property[] }) {
  const [[i, dir], setState] = useState([0, 0]);
  const p = homes[i];
  const next = homes[(i + 1) % homes.length];
  const step = (d: number) => setState([(i + d + homes.length) % homes.length, d]);
  const dropIn = dir === 0;

  return (
    <div className="relative">
      <motion.div
        onPanEnd={(_, info) => Math.abs(info.offset.x) > 50 && step(info.offset.x < 0 ? 1 : -1)}
        style={{ touchAction: "pan-y" }}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-[#EBE5DC] select-none shadow-[0_16px_40px_rgba(25,28,25,0.06)] sm:aspect-[5/4] lg:aspect-auto lg:h-[min(calc(100svh-12rem),40rem)] lg:min-h-[30rem]"
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={p.slug}
            custom={dir}
            className="absolute inset-0 gpu-accel"
            variants={{
              enter: (d: number) => ({ opacity: 0, scale: 1.04, x: `${d * 4}%` }),
              center: { opacity: 1, scale: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: `${d * -4}%` }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image
              src={p.images[0]}
              alt={`${p.title} in ${p.neighborhood}`}
              fill
              priority={i === 0}
              draggable={false}
              sizes="(min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        {/* Preload the next photo */}
        <Image
          src={next.images[0]}
          alt=""
          fill
          sizes="(min-width: 1024px) 48vw, 100vw"
          className="pointer-events-none -z-10 opacity-0"
        />

        {/* Bottom architectural caption panel */}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#191C19]/85 via-[#191C19]/40 to-transparent p-4 pt-16 text-[#FAF8F5] sm:p-6 sm:pt-28">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={p.slug}
              className="min-w-0"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
            >
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#DCD6CA] block mb-1">
                {p.category.toUpperCase()} • {p.neighborhood}
              </span>
              <Link
                href={`/homes/${p.slug}`}
                className="font-display block truncate text-lg sm:text-xl md:text-2xl font-normal text-[#FAF8F5] hover:text-[#DCD6CA] transition-colors"
              >
                {p.title}
              </Link>
            </motion.div>
          </AnimatePresence>

          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs font-medium tracking-wider text-[#DCD6CA] tabular-nums mr-1 hidden sm:inline" aria-live="polite">
              0{i + 1} / 0{homes.length}
            </span>
            <button
              onClick={() => step(-1)}
              aria-label="Previous home"
              className="grid size-10 place-items-center rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-[#FAF8F5] hover:bg-white hover:text-[#191C19] transition-all"
            >
              <ArrowLeft className="size-4" />
            </button>
            <button
              onClick={() => step(1)}
              aria-label="Next home"
              className="grid size-10 place-items-center rounded-full border border-white/25 bg-black/30 backdrop-blur-md text-[#FAF8F5] hover:bg-white hover:text-[#191C19] transition-all"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Suspended architectural plaque */}
      <motion.div
        key={p.slug}
        className="absolute top-8 left-3 w-[155px] origin-top sm:top-10 sm:left-6 sm:w-[210px] z-10"
        initial={dropIn ? { rotate: -8, y: -16 } : { rotate: dir > 0 ? 8 : -8, y: 0 }}
        animate={{ rotate: 0, y: 0 }}
        transition={{ type: "spring", stiffness: 90, damping: 10, mass: 0.8, delay: dropIn ? 0.2 : 0 }}
      >
        <Link href={`/homes/${p.slug}`} aria-label={`Open ${p.title}`} className="block group">
          <motion.div
            className="origin-top"
            whileHover={{ rotate: [0, 2, -1.5, 1, 0] }}
            transition={{ type: "tween", duration: 0.8, ease: "easeInOut" }}
          >
            <Sign hung>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#889088]">
                  TO-LET
                </span>
                <span className="size-1.5 rounded-full bg-[#4E6051]" />
              </div>
              <p className="font-bangla text-xs text-[#586058]" lang="bn">
                বাসা ভাড়া হবে
              </p>
              <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-[#E6E1D8] pt-2 text-xs sm:text-sm text-[#191C19]">
                <span className="text-[#586058] font-medium">{p.beds} Bed</span>
                <span className="font-semibold text-[#A46944] tabular-nums">{bdt(p.rent)}</span>
              </div>
            </Sign>
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
