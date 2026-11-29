"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const slide = {
  enter: (d: number) => ({ opacity: 0, x: `${d * 8}%` }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: `${d * -8}%` }),
};
const noop = () => () => {};

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const [[i, dir], setState] = useState([0, 0]);
  const [full, setFull] = useState(false);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const n = images.length;
  const go = (to: number) => setState([(to + n) % n, to > i ? 1 : -1]);
  const step = (d: number) => setState([(i + d + n) % n, d]);
  const onPanEnd = (_: unknown, info: { offset: { x: number } }) => Math.abs(info.offset.x) > 50 && step(info.offset.x < 0 ? 1 : -1);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFull(false);
      if (e.key === "ArrowRight") setState(([j]) => [(j + 1) % n, 1]);
      if (e.key === "ArrowLeft") setState(([j]) => [(j - 1 + n) % n, -1]);
    };
    const root = document.documentElement;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [full, n]);

  const photo = (sizes: string, priority = false) => (
    <AnimatePresence initial={false} custom={dir}>
      <motion.div key={i} custom={dir} variants={slide} initial="enter" animate="center" exit="exit" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-0">
        <Image src={images[i]} alt={`${title}, photo ${i + 1} of ${n}`} fill priority={priority && i === 0} draggable={false} sizes={sizes} className="object-cover" />
      </motion.div>
    </AnimatePresence>
  );

  const arrows = (big = false) => (
    <>
      {[-1, 1].map((d) => (
        <button
          key={d}
          onClick={(e) => {
            e.stopPropagation();
            step(d);
          }}
          aria-label={d < 0 ? "Previous photo" : "Next photo"}
          className={`absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full bg-board/90 text-ink hover:bg-board ${big ? "size-12" : "size-10"} ${d < 0 ? "left-4" : "right-4"}`}
        >
          {d < 0 ? <ChevronLeft className="size-5" /> : <ChevronRight className="size-5" />}
        </button>
      ))}
    </>
  );

  return (
    <div>
      <motion.div
        layoutId="gallery-frame"
        onPanEnd={onPanEnd}
        style={{ touchAction: "pan-y", borderRadius: 22 }}
        className="group relative aspect-[4/3] cursor-zoom-in overflow-hidden bg-surface select-none sm:aspect-[16/9] lg:aspect-[21/9]"
        onClick={() => setFull(true)}
      >
        {photo("(min-width: 1280px) 1200px, 100vw", true)}
        <div className="opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">{arrows()}</div>
        <span className="absolute right-4 bottom-4 flex items-center gap-2 rounded-full bg-board/85 px-3 py-1.5 text-sm font-semibold backdrop-blur">
          <Expand className="size-3.5" />
          {i + 1} / {n}
        </span>
      </motion.div>

      <div className="mt-3 flex gap-3">
        {images.map((src, d) => (
          <button key={src} onClick={() => go(d)} aria-label={`Show photo ${d + 1}`} className="relative aspect-[4/3] w-20 overflow-hidden rounded-xl sm:w-24">
            <Image src={src} alt="" fill sizes="128px" className={`object-cover transition-opacity ${d === i ? "" : "opacity-60 hover:opacity-100"}`} />
            {d === i && <motion.span layoutId="gallery-active" className="absolute inset-0 rounded-xl ring-2 ring-accent ring-inset" />}
          </button>
        ))}
      </div>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {full && (
              <motion.div
                className="fixed inset-0 z-[70] bg-ink/95"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setFull(false)}
                role="dialog"
                aria-modal="true"
                aria-label={`${title} photos`}
              >
                <motion.div
                  layoutId="gallery-frame"
                  onPanEnd={onPanEnd}
                  style={{ touchAction: "none", borderRadius: 16 }}
                  className="absolute inset-4 overflow-hidden select-none sm:inset-x-16 sm:inset-y-20"
                  onClick={(e) => e.stopPropagation()}
                >
                  {photo("100vw")}
                  {arrows(true)}
                </motion.div>
                <div className="absolute inset-x-4 top-4 flex items-center justify-between text-board sm:inset-x-16 sm:top-6">
                  <p className="font-semibold">
                    {title} <span className="text-board/60">{i + 1} / {n}</span>
                  </p>
                  <button onClick={() => setFull(false)} aria-label="Close photos" autoFocus className="grid size-10 place-items-center rounded-full border-2 border-board/60 hover:bg-board hover:text-ink">
                    <X className="size-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
