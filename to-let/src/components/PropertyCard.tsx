"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Heart, MapPin } from "lucide-react";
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
      whileTap={{ scale: 0.84 }}
      animate={{ scale: on ? [1, 1.25, 1] : 1 }}
      transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save residence"}
      className={`grid size-9.5 place-items-center rounded-full border border-white/40 bg-white/80 backdrop-blur-md shadow-sm hover:bg-white hover:border-[#191C19] transition-all duration-200 ${className}`}
    >
      <Heart className={`size-4 transition-colors ${on ? "fill-[#A46944] text-[#A46944]" : "text-[#191C19]"}`} />
    </motion.button>
  );
}

export function PropertyCard({ property: p, wide = false }: { property: Property; wide?: boolean }) {
  const [[i, dir], setPhoto] = useState([0, 0]);
  const swiped = useRef(false);
  const n = p.images.length;
  const show = (next: number, d: number) => setPhoto([(next + n) % n, d]);
  const go = (e: React.MouseEvent, next: number) => {
    e.preventDefault();
    e.stopPropagation();
    show(next, next > i ? 1 : -1);
  };

  return (
    <Link
      href={`/homes/${p.slug}`}
      className="group block rounded-2xl border border-[#E6E1D8] bg-white overflow-hidden shadow-[0_4px_24px_rgba(25,28,25,0.03)] hover:shadow-[0_16px_40px_rgba(25,28,25,0.08)] transition-all duration-500"
      onClick={(e) => {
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
        className={`relative overflow-hidden bg-[#EBE5DC] ${wide ? "aspect-[4/3] md:aspect-[2/1]" : "aspect-[4/3]"}`}
      >
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={i}
            custom={dir}
            className="absolute inset-0 gpu-accel"
            variants={{
              enter: (d: number) => ({ x: `${d * 10}%`, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: `${d * -10}%`, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <Image
              src={p.images[i]}
              alt={`${p.title}, photo ${i + 1} of ${n}`}
              fill
              draggable={false}
              sizes={wide ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 1280px) 30vw, (min-width: 768px) 45vw, 100vw"}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </motion.div>
        </AnimatePresence>

        {/* Floating price badge */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center z-10">
          <span className="rounded-full bg-[#191C19]/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-[#FAF8F5] shadow-sm">
            {bdt(p.rent)}
            <span className="text-[10px] text-[#DCD6CA] font-normal ml-0.5">/mo</span>
          </span>
          <span className="rounded-full bg-white/90 backdrop-blur-md border border-[#E6E1D8] px-2.5 py-0.5 text-[9px] font-semibold tracking-[0.16em] uppercase text-[#586058] shadow-xs">
            {p.category}
          </span>
        </div>

        <SaveButton slug={p.slug} className="absolute top-3 right-3 z-10" />

        {/* Gallery navigation controls */}
        <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 z-10">
          <button
            type="button"
            onClick={(e) => go(e, i - 1)}
            aria-label="Previous photo"
            className="grid size-9 place-items-center rounded-full bg-white/90 backdrop-blur-md text-[#191C19] shadow-sm hover:bg-white hover:scale-105 transition-all"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={(e) => go(e, i + 1)}
            aria-label="Next photo"
            className="grid size-9 place-items-center rounded-full bg-white/90 backdrop-blur-md text-[#191C19] shadow-sm hover:bg-white hover:scale-105 transition-all"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 z-10">
          {p.images.map((_, d) => (
            <button
              key={d}
              type="button"
              onClick={(e) => go(e, d)}
              aria-label={`Show photo ${d + 1}`}
              className={`h-1 rounded-full transition-all duration-300 ${d === i ? "w-4 bg-white" : "w-1 bg-white/50"}`}
            />
          ))}
        </div>
      </motion.div>

      {/* Residence metadata matching Idea 1 */}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className={`font-display font-normal text-[#191C19] transition-colors group-hover:text-[#4E6051] truncate ${wide ? "text-xl sm:text-2xl" : "text-base sm:text-lg"}`}>
              {p.title}
            </h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-[#586058] font-medium">
              <MapPin className="size-3 text-[#A46944] shrink-0" />
              <span>{p.neighborhood}, Dhaka</span>
            </p>
          </div>
          <div className="grid size-8 shrink-0 place-items-center rounded-full border border-[#E6E1D8] text-[#191C19] group-hover:bg-[#191C19] group-hover:text-[#FAF8F5] group-hover:border-[#191C19] transition-all">
            <ArrowUpRight className="size-4" />
          </div>
        </div>

        {/* Specs row */}
        <div className="mt-4 flex items-center justify-between border-t border-[#E6E1D8] pt-3 text-xs text-[#586058] font-medium">
          <div className="flex items-center gap-3">
            <span>{p.beds} Beds</span>
            <span className="size-1 rounded-full bg-[#E6E1D8]" />
            <span>{p.baths} Baths</span>
          </div>
          <span className="tabular-nums text-[#191C19] font-semibold">{p.sqft.toLocaleString()} sq ft</span>
        </div>
      </div>
    </Link>
  );
}
