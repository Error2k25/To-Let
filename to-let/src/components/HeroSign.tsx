"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { bdt, type Property } from "@/lib/data";
import { Sign } from "./Sign";

/** Hero photo with a hung TO-LET sign; flipping homes (arrows or swipe) swings the sign. */
export function HeroSign({ homes }: { homes: Property[] }) {
  const [[i, dir], setState] = useState([0, 0]);
  const p = homes[i];
  const next = homes[(i + 1) % homes.length];
  const step = (d: number) => setState([(i + d + homes.length) % homes.length, d]);
  const dropIn = dir === 0; // only before the first flip

  return (
    <div className="relative">
      <motion.div
        onPanEnd={(_, info) => Math.abs(info.offset.x) > 50 && step(info.offset.x < 0 ? 1 : -1)}
        style={{ touchAction: "pan-y" }}
        className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-surface select-none sm:aspect-[5/4] sm:rounded-[28px] lg:aspect-auto lg:h-[min(calc(100svh-10rem),38rem)] lg:min-h-[28rem]"
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={p.slug}
            custom={dir}
            className="absolute inset-0"
            variants={{
              enter: (d: number) => ({ opacity: 0, scale: 1.06, x: `${d * 6}%` }),
              center: { opacity: 1, scale: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: `${d * -6}%` }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image src={p.images[0]} alt={`${p.title} in ${p.neighborhood}`} fill priority={i === 0} draggable={false} sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        {/* Preload the next photo so flipping never shows an empty frame. */}
        <Image src={next.images[0]} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="pointer-events-none -z-10 opacity-0" />

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-ink/70 to-transparent p-3 pt-14 text-board sm:p-6 sm:pt-24">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={p.slug} className="min-w-0" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
              <Link href={`/homes/${p.slug}`} className="block truncate text-base sm:text-lg font-semibold hover:underline">
                {p.title}
              </Link>
              <span className="text-sm text-board/80">{p.neighborhood}</span>
            </motion.div>
          </AnimatePresence>
          <div className="flex shrink-0 items-center gap-2">
            <span className="sr-only mr-1 text-sm font-semibold text-board/85 tabular-nums sm:not-sr-only" aria-live="polite">
              {i + 1} / {homes.length}
            </span>
            <button onClick={() => step(-1)} aria-label="Previous home" className="grid size-11 place-items-center rounded-full bg-board text-ink hover:bg-surface">
              <ArrowLeft className="size-5" />
            </button>
            <button onClick={() => step(1)} aria-label="Next home" className="grid size-11 place-items-center rounded-full bg-board text-ink hover:bg-surface">
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>
      </motion.div>

      <motion.div
        key={p.slug}
        className="absolute top-12 left-3 w-[150px] origin-top sm:top-16 sm:left-8 sm:w-[220px]"
        initial={dropIn ? { rotate: -16, y: -24 } : { rotate: dir > 0 ? 12 : -16, y: 0 }}
        animate={{ rotate: -3, y: 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 6, mass: 0.9, delay: dropIn ? 0.35 : 0 }}
      >
        <Link href={`/homes/${p.slug}`} aria-label={`Open ${p.title}`} className="block">
          <motion.div className="origin-top" whileHover={{ rotate: [0, 4, -3, 2, 0] }} transition={{ type: "tween", duration: 0.8, ease: "easeInOut" }}>
            <Sign hung>
              <p className="type-sign text-[34px] sm:text-[60px]">To-let</p>
              <p className="mt-0.5 font-bangla text-sm text-ink sm:mt-1 sm:text-lg" lang="bn">
                বাসা ভাড়া হবে
              </p>
              <div className="mt-2 flex items-baseline justify-between gap-2 border-t-2 border-ink pt-1.5 text-sm text-ink sm:mt-3 sm:pt-2 sm:text-base">
                <span className="font-semibold whitespace-nowrap">{p.beds} bed</span>
                <span className="font-bold whitespace-nowrap sm:text-lg">{bdt(p.rent)}</span>
              </div>
            </Sign>
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
