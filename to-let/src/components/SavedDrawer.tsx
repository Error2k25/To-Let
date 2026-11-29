"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { bdt, getProperty } from "@/lib/data";
import { useSaved, useTours } from "@/lib/storage";
import { Sign } from "./Sign";

// "YYYY-MM-DD" as a local date (new Date(iso) would parse it as UTC midnight).
const localDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export function SavedDrawer() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"homes" | "tours">("homes");
  const { saved, toggle } = useSaved();
  const [tours] = useTours();
  const trigger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    const opener = trigger.current;
    window.addEventListener("keydown", onKey);
    root.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [open]);

  const homes = saved.map(getProperty).filter((p) => p !== undefined);
  const tourList = tours
    .map((t) => ({ ...t, home: getProperty(t.slug), day: localDate(t.date) }))
    .filter((t) => t.home && !Number.isNaN(t.day.getTime()))
    .sort((a, b) => a.day.getTime() - b.day.getTime());
  const rents = homes.map((p) => p.rent);
  const close = () => setOpen(false);

  const drawer = (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-[440px] flex-col bg-bg sm:border-l-2 sm:border-ink"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 34, stiffness: 320 }}
          >
            <header className="flex items-center justify-between gap-4 px-5 pt-5 pb-4">
              <h2 id="saved-title" className="type-sign text-[2.75rem]">
                Your list
              </h2>
              <button ref={closeBtn} onClick={close} aria-label="Close" className="grid size-10 place-items-center rounded-full border-2 border-ink hover:bg-ink hover:text-board">
                <X className="size-5" />
              </button>
            </header>

            <div className="px-5">
              <div className="flex rounded-full bg-surface p-1" role="tablist">
                {(
                  [
                    ["homes", "Saved homes", homes.length],
                    ["tours", "Tours", tourList.length],
                  ] as const
                ).map(([id, label, count]) => (
                  <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="relative flex-1 rounded-full py-2 text-sm font-semibold">
                    {tab === id && <motion.span layoutId="drawer-tab" className="absolute inset-0 rounded-full bg-board shadow-sm" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                    <span className={`relative ${tab === id ? "text-ink" : "text-muted"}`}>
                      {label} <span className={tab === id ? "text-accent-deep" : "text-muted"}>{count}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {tab === "homes" &&
                (homes.length === 0 ? (
                  <Empty line="Nothing saved yet" hint="Tap the heart on any home to keep it here." cta="Browse homes" onGo={close} />
                ) : (
                  <ul className="space-y-3">
                    <AnimatePresence initial={false}>
                      {homes.map((p) => (
                        <motion.li key={p.slug} layout exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.2 }} className="group relative flex gap-4 rounded-[18px] bg-board p-2.5 pr-3">
                          <div className="relative h-[84px] w-[112px] shrink-0 overflow-hidden rounded-[12px] bg-surface">
                            <Image src={p.images[0]} alt="" fill sizes="112px" className="object-cover" />
                          </div>
                          <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                            <div>
                              <Link href={`/homes/${p.slug}`} onClick={close} className="block truncate font-bold after:absolute after:inset-0 after:rounded-[18px] hover:underline">
                                {p.title}
                              </Link>
                              <p className="truncate text-sm text-muted">
                                {p.neighborhood}, {p.beds} bed
                              </p>
                            </div>
                            <p className="text-sm font-bold text-accent-deep">
                              {bdt(p.rent)}
                              <span className="font-medium text-muted">/mo</span>
                            </p>
                          </div>
                          <button
                            onClick={() => toggle(p.slug)}
                            aria-label={`Remove ${p.title} from saved`}
                            className="relative z-10 grid size-11 shrink-0 place-items-center self-center rounded-full hover:bg-surface"
                          >
                            <Heart className="size-[18px] fill-accent text-accent" />
                          </button>
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                ))}

              {tab === "tours" &&
                (tourList.length === 0 ? (
                  <Empty line="No tours booked" hint="Open any home and book a tour. It will show up here." cta="Find a home" onGo={close} />
                ) : (
                  <ul className="space-y-3">
                    {tourList.map((t) => {
                      const past = t.day < startOfToday();
                      return (
                        <li key={t.slug} className={`relative flex items-stretch overflow-hidden rounded-[18px] bg-board ${past ? "opacity-55" : ""}`}>
                          <div className="flex w-[76px] shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-line py-3">
                            <span className="text-sm font-semibold text-accent-deep">{t.day.toLocaleDateString("en-GB", { month: "short" })}</span>
                            <span className="type-sign text-3xl sm:text-4xl">{t.day.getDate()}</span>
                            <span className="text-sm text-muted">{t.day.toLocaleDateString("en-GB", { weekday: "short" })}</span>
                          </div>
                          <div className="min-w-0 flex-1 px-4 py-3">
                            <Link href={`/homes/${t.slug}`} onClick={close} className="block truncate font-bold after:absolute after:inset-0 hover:underline">
                              {t.home!.title}
                            </Link>
                            <p className="text-sm text-muted">{t.home!.neighborhood}</p>
                            <p className="mt-1 text-sm font-semibold">{past ? `Visited at ${t.time}` : `At ${t.time}`}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ))}
            </div>

            {tab === "homes" && homes.length > 0 && (
              <footer className="flex items-center justify-between gap-4 border-t-2 border-ink px-5 py-4">
                <p className="text-sm text-muted">
                  {homes.length === 1 ? "1 home" : `${homes.length} homes`},{" "}
                  <span className="font-semibold text-ink">
                    {Math.min(...rents) === Math.max(...rents) ? bdt(rents[0]) : `${bdt(Math.min(...rents))} to ${bdt(Math.max(...rents))}`}
                  </span>{" "}
                  a month
                </p>
                <Link href="/saved" onClick={close} className="shrink-0 rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-ink hover:bg-ink hover:text-board">
                  Compare
                </Link>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        ref={trigger}
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-full border-2 border-ink px-4 py-2 hover:bg-ink hover:text-board"
        aria-label={`Your list: ${homes.length} saved homes`}
        aria-haspopup="dialog"
        data-list-target
      >
        <Heart className={`size-4 ${homes.length ? "fill-accent text-accent" : ""}`} />
        {/* Re-keyed on every change so the count pops when a home is saved or removed. */}
        <motion.span
          key={homes.length}
          initial={{ scale: 1.8, color: "var(--coral-deep)" }}
          animate={{ scale: 1, color: "currentColor" }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className="inline-block min-w-[1ch] text-sm font-bold"
        >
          {homes.length}
        </motion.span>
      </button>
      {/* Portal: the header's backdrop-blur would otherwise trap position:fixed inside it. */}
      {mounted && createPortal(drawer, document.body)}
    </>
  );
}

const noop = () => () => {};
// Only called while the drawer is open, never during prerender.
const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

function Empty({ line, hint, cta, onGo }: { line: string; hint: string; cta: string; onGo: () => void }) {
  return (
    <div className="flex flex-col items-center pt-16 text-center">
      <Sign hung className="-rotate-2">
        <p className="type-sign text-2xl sm:text-3xl">{line}</p>
      </Sign>
      <p className="mt-4 sm:mt-6 max-w-[28ch] text-muted">{hint}</p>
      <Link href="/explore" onClick={onGo} className="mt-5 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-ink hover:bg-ink hover:text-board">
        {cta}
      </Link>
    </div>
  );
}
