"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTours } from "@/lib/storage";
import { Sign } from "./Sign";

const TIMES = ["10:00", "12:30", "15:00", "17:30"];

export function TourModal({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [tours, setTours] = useTours();
  const booked = tours.find((t) => t.slug === slug);
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-full bg-accent px-4 sm:px-6 py-4 font-bold text-ink hover:bg-ink hover:text-board"
      >
        {booked ? "Change tour" : "Book a tour"}
      </button>
      {booked && (
        <p className="mt-3 text-center text-sm text-muted">
          Tour booked for {pretty(booked.date)} at {booked.time}
        </p>
      )}

      {/* Portal: the sticky sidebar's stacking context would keep the overlay under the header. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[60] grid place-items-end bg-ink/40 backdrop-blur-sm sm:place-items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Book a tour of ${title}`}
                  onClick={(e) => e.stopPropagation()}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 40, opacity: 0 }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border-2 border-ink bg-bg p-4 sm:max-w-lg sm:rounded-[28px] sm:p-8"
                >
                  <TourForm
                    title={title}
                    initial={booked}
                    onClose={() => setOpen(false)}
                    onBook={(t) =>
                      setTours((all) => [
                        ...all.filter((x) => x.slug !== slug),
                        { slug, ...t },
                      ])
                    }
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

const noop = () => () => {};

/** "2026-11-18" → "Wed 18 Nov", read as a local date. */
function pretty(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

type Booking = { date: string; time: string; name: string };

function TourForm({
  title,
  initial,
  onClose,
  onBook,
}: {
  title: string;
  initial?: Booking;
  onClose: () => void;
  onBook: (b: Booking) => void;
}) {
  const days = Array.from({ length: 6 }, (_, d) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + d + 1);
    return {
      iso: dt.toLocaleDateString("en-CA"),
      day: dt.toLocaleDateString("en-GB", { weekday: "short" }),
      num: dt.getDate(),
    };
  });
  // A previous booking's day may have passed; only reuse it if it's still offered.
  const [date, setDate] = useState(days.some((d) => d.iso === initial?.date) ? initial!.date : days[0].iso);
  const [time, setTime] = useState(initial?.time ?? TIMES[1]);
  const [name, setName] = useState(initial?.name ?? "");
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="flex flex-col items-center py-4 text-center">
        {/* Stamp: slams down onto the card, then settles. */}
        <motion.div
          initial={{ scale: 2.4, rotate: -18, opacity: 0 }}
          animate={{ scale: 1, rotate: -4, opacity: 1 }}
          transition={{ type: "spring", stiffness: 420, damping: 18 }}
        >
          <Sign>
            <p className="type-sign text-5xl sm:text-6xl">Booked</p>
            <p className="mt-1 border-t-2 border-ink pt-2 text-base sm:text-lg font-bold text-ink">
              {pretty(date)}, {time}
            </p>
          </Sign>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-6 sm:mt-8 text-base sm:text-lg">
          See you there, {name.split(" ")[0]}.
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mt-1 text-muted">
          {title}. Find it any time under your list in the header.
        </motion.p>
        <button
          onClick={onClose}
          className="mt-6 sm:mt-8 rounded-full bg-ink px-4 sm:px-6 py-3 font-bold text-board"
        >
          Done
        </button>
      </div>
    );

  const chip = (on: boolean) =>
    `relative rounded-2xl border-2 px-3 py-2.5 text-sm transition-colors ${on ? "border-ink text-board" : "border-line hover:border-ink"}`;
  // Selected chip background slides between options.
  const pill = (id: string) => (
    <motion.span layoutId={id} className="absolute -inset-[2px] rounded-2xl bg-ink" transition={{ type: "spring", stiffness: 500, damping: 36 }} />
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onBook({ date, time, name: name.trim() });
        setDone(true);
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="type-sign text-4xl sm:text-5xl">Book a tour</h2>
          <p className="mt-1 text-muted">{title}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="rounded-full p-2 hover:bg-surface"
        >
          <X className="size-5" />
        </button>
      </div>

      <fieldset className="mt-6 sm:mt-8">
        <legend className="mb-3 text-sm text-muted">Day</legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {days.map((d) => (
            <button
              type="button"
              key={d.iso}
              onClick={() => setDate(d.iso)}
              className={chip(date === d.iso)}
              aria-pressed={date === d.iso}
            >
              {date === d.iso && pill("tour-day")}
              <span className="relative block text-sm opacity-80">{d.day}</span>
              <span className="relative text-base sm:text-lg font-bold">{d.num}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-4 sm:mt-6">
        <legend className="mb-3 text-sm text-muted">Time</legend>
        <div className="grid grid-cols-4 gap-2">
          {TIMES.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTime(t)}
              className={`${chip(time === t)} font-semibold`}
              aria-pressed={time === t}
            >
              {time === t && pill("tour-time")}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-4 sm:mt-6 block">
        <span className="mb-2 block text-sm text-muted">Your name</span>
        <input
          required
          minLength={2}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-2xl border-2 border-line bg-board px-4 py-3 outline-none focus:border-ink"
        />
      </label>

      <button
        type="submit"
        className="mt-6 sm:mt-8 w-full rounded-full bg-accent px-4 sm:px-6 py-4 font-bold text-ink hover:bg-ink hover:text-board"
      >
        Book tour
      </button>
      <p className="mt-3 text-center text-sm text-muted">
        This is a demo. Your booking is saved on this device only.
      </p>
    </form>
  );
}
