"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { bdt, type Property } from "@/lib/data";
import { flyToList } from "@/lib/fly";
import { useSaved } from "@/lib/storage";

export function SaveButton({ slug, className = "" }: { slug: string; className?: string }) {
  const { saved, toggle } = useSaved();
  const on = saved.includes(slug);
  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!on) flyToList(e.currentTarget);
        toggle(slug);
      }}
      whileTap={{ scale: 0.8 }}
      animate={{ scale: on ? [1, 1.3, 1] : 1 }}
      // Keyframe pop (3 values) needs a tween; springs only animate between two values.
      transition={{ type: "tween", duration: 0.35, ease: "easeOut" }}
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save home"}
      className={`grid size-11 place-items-center rounded-full bg-board/85 backdrop-blur-md hover:bg-board ${className}`}
    >
      <Heart className={`size-4 transition-colors ${on ? "fill-accent text-accent" : "text-ink"}`} />
    </motion.button>
  );
}

export function PropertyCard({ property: p, wide = false }: { property: Property; wide?: boolean }) {
  const [[i, dir], setPhoto] = useState([0, 0]);
  const swiped = useRef(false);
  const n = p.images.length;
  const show = (next: number, d: number) => setPhoto([(next + n) % n, d]);
  const go = (e: React.MouseEvent, next: number) => {
    // Card is a link: switching photos must not navigate.
    e.preventDefault();
    e.stopPropagation();
    show(next, next > i ? 1 : -1);
  };

  return (
    <Link
      href={`/homes/${p.slug}`}
      className="group block"
      onClick={(e) => {
        // A swipe ends with a click; swallow it so swiping photos never opens the listing.
        if (swiped.current) e.preventDefault();
        swiped.current = false;
      }}
    >
      <motion.div
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) < 40) return;
          swiped.current = true;
          show(i + (info.offset.x < 0 ? 1 : -1), info.offset.x < 0 ? 1 : -1);
        }}
        style={{ touchAction: "pan-y" }}
        className={`relative overflow-hidden rounded-[18px] bg-surface ${wide ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/3]"}`}
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={i}
            custom={dir}
            className="absolute inset-0"
            variants={{ enter: (d: number) => ({ x: `${d * 12}%`, opacity: 0 }), center: { x: 0, opacity: 1 }, exit: (d: number) => ({ x: `${d * -12}%`, opacity: 0 }) }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={p.images[i]}
              alt={`${p.title}, photo ${i + 1} of ${n}`}
              fill
              draggable={false}
              sizes={wide ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"}
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>

        <span className="absolute top-3 left-3 -rotate-2 rounded-[4px] border-2 border-ink bg-board px-2 py-0.5 text-sm font-bold text-accent-deep shadow-[3px_3px_0_var(--ink)]">
          {bdt(p.rent)}
          <span className="font-medium text-ink">/mo</span>
        </span>
        <SaveButton slug={p.slug} className="absolute top-3 right-3" />

        <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button type="button" onClick={(e) => go(e, i - 1)} aria-label="Previous photo" className="grid size-11 place-items-center rounded-full bg-board/90 hover:bg-board">
            <ChevronLeft className="size-4" />
          </button>
          <button type="button" onClick={(e) => go(e, i + 1)} aria-label="Next photo" className="grid size-11 place-items-center rounded-full bg-board/90 hover:bg-board">
            <ChevronRight className="size-4" />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5">
          {p.images.map((_, d) => (
            <button
              key={d}
              type="button"
              onClick={(e) => go(e, d)}
              aria-label={`Show photo ${d + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${d === i ? "w-5 bg-board" : "w-1.5 bg-board/60"}`}
            />
          ))}
        </div>
      </motion.div>

      <div className="mt-3">
        <h3 className={`font-bold tracking-tight group-hover:underline ${wide ? "text-lg sm:text-xl" : "text-base"}`}>{p.title}</h3>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
          <span>{p.neighborhood}</span>
          <span>
            {p.beds} bed, {p.baths} bath
          </span>
          <span>{p.sqft.toLocaleString()} sq ft</span>
        </p>
      </div>
    </Link>
  );
}
