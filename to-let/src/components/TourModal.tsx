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
        className="w-full rounded-full bg-[#191C19] px-6 py-4 font-semibold text-xs tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] active:scale-[0.98] transition-all duration-300 shadow-sm"
      >
        {booked ? "Reschedule Private Viewing" : "Schedule Private Viewing"}
      </button>
      {booked && (
        <p className="mt-3 text-center text-xs text-[#586058] font-medium">
          Viewing scheduled for <span className="font-semibold text-[#191C19]">{pretty(booked.date)} at {booked.time}</span>
        </p>
      )}

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[60] grid place-items-end bg-[#191C19]/60 backdrop-blur-sm sm:place-items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`Schedule a private viewing of ${title}`}
                  onClick={(e) => e.stopPropagation()}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 24, opacity: 0 }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl border border-[#E6E1D8] bg-[#FAF8F5] p-6 sm:max-w-lg sm:rounded-3xl sm:p-8 shadow-[0_24px_64px_rgba(25,28,25,0.2)]"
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
  const [date, setDate] = useState(days.some((d) => d.iso === initial?.date) ? initial!.date : days[0].iso);
  const [time, setTime] = useState(initial?.time ?? TIMES[1]);
  const [name, setName] = useState(initial?.name ?? "");
  const [done, setDone] = useState(false);

  if (done)
    return (
      <div className="flex flex-col items-center py-4 text-center">
        <motion.div
          initial={{ scale: 1.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="w-full max-w-xs"
        >
          <Sign>
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#4E6051] block mb-1">
              CONFIRMED
            </span>
            <p className="font-display text-4xl sm:text-5xl font-normal text-[#191C19]">Reserved</p>
            <p className="mt-2 border-t border-[#E6E1D8] pt-2 text-xs sm:text-sm font-semibold text-[#191C19]">
              {pretty(date)}, {time}
            </p>
          </Sign>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="font-display mt-6 sm:mt-8 text-xl sm:text-2xl text-[#191C19]">
          We look forward to meeting you, {name.split(" ")[0]}.
        </motion.p>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-1 text-xs sm:text-sm text-[#586058] max-w-xs">
          Your private viewing for {title} is confirmed. A concierge advisor will welcome you.
        </motion.p>
        <button
          onClick={onClose}
          className="mt-6 sm:mt-8 rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold uppercase tracking-wider text-[#FAF8F5] hover:bg-[#2B302B] transition-all"
        >
          Close Window
        </button>
      </div>
    );

  const chip = (on: boolean) =>
    `relative rounded-xl border px-3 py-2 text-xs transition-colors ${on ? "border-[#191C19] text-[#FAF8F5]" : "border-[#E6E1D8] bg-white text-[#191C19] hover:border-[#191C19]"}`;
  const pill = (id: string) => (
    <motion.span layoutId={id} className="absolute -inset-[1px] rounded-xl bg-[#191C19]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />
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
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
            ATELIER PRIVATE VIEWING
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">Book an appointment</h2>
          <p className="mt-1 text-xs text-[#586058] truncate max-w-sm">{title}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-9 place-items-center rounded-full border border-[#E6E1D8] text-[#586058] hover:bg-[#FAF8F5] hover:text-[#191C19] transition-all"
        >
          <X className="size-4" />
        </button>
      </div>

      <fieldset className="mt-6">
        <legend className="mb-2 text-xs font-semibold tracking-wider uppercase text-[#889088]">Select Preferred Day</legend>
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
              <span className="relative block text-[10px] opacity-75">{d.day}</span>
              <span className="relative text-sm sm:text-base font-semibold">{d.num}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-5">
        <legend className="mb-2 text-xs font-semibold tracking-wider uppercase text-[#889088]">Select Time Window</legend>
        <div className="grid grid-cols-4 gap-2">
          {TIMES.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setTime(t)}
              className={`${chip(time === t)} font-medium`}
              aria-pressed={time === t}
            >
              {time === t && pill("tour-time")}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block">
        <span className="mb-2 block text-xs font-semibold tracking-wider uppercase text-[#889088]">Your Full Name</span>
        <input
          required
          minLength={2}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rafiq Ahmed"
          className="w-full rounded-xl border border-[#E6E1D8] bg-white px-4 py-3 text-xs sm:text-sm text-[#191C19] outline-none focus:border-[#191C19] transition-colors"
        />
      </label>

      <button
        type="submit"
        className="mt-6 w-full rounded-full bg-[#191C19] px-6 py-3.5 font-semibold text-xs tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all duration-300 shadow-sm"
      >
        Confirm Viewing Request
      </button>
      <p className="mt-3 text-center text-[11px] text-[#889088]">
        Viewing requests are held for 24 hours. A representative will confirm by phone.
      </p>
    </form>
  );
}
