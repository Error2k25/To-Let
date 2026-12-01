"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { bdt, computeYield } from "@/lib/data";
import { useStored } from "@/lib/storage";
import { Sign } from "./Sign";

const DEFAULTS = { value: 45000000, rent: 135000, costs: 18, vacancy: 6 };
const FIELDS = [
  { key: "value", label: "Estimated property value", min: 5000000, max: 200000000, step: 500000, fmt: bdt },
  { key: "rent", label: "Anticipated monthly rent", min: 20000, max: 600000, step: 5000, fmt: bdt },
  { key: "costs", label: "Service charges, tax & maintenance", min: 0, max: 50, step: 1, fmt: (n: number) => `${n}%` },
  { key: "vacancy", label: "Expected vacancy allowance", min: 0, max: 30, step: 1, fmt: (n: number) => `${n}%` },
] as const;

/** Counts smoothly to `value` instead of jumping. */
function Rolling({ value, format }: { value: number; format: (n: number) => string }) {
  const spring = useSpring(value, { stiffness: 140, damping: 22 });
  const text = useTransform(spring, format);
  useEffect(() => spring.set(value), [spring, value]);
  return <motion.span>{text}</motion.span>;
}

const pct = (n: number) => `${n.toFixed(1)}%`;

export function YieldCalculator() {
  const [v, setV] = useStored("tolet:yield", DEFAULTS);
  const r = computeYield(v.value, v.rent, v.costs, v.vacancy);
  const tilt = Math.max(-6, Math.min(4, (r.netYield - 4) * 0.8));

  return (
    <div className="rounded-3xl border border-[#E6E1D8] bg-white p-6 sm:p-10 shadow-[0_16px_40px_rgba(25,28,25,0.03)]">
      <div className="grid grid-cols-1 items-center gap-8 sm:gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          {FIELDS.map((f) => {
            const fill = ((v[f.key] - f.min) / (f.max - f.min)) * 100;
            return (
              <label key={f.key} className="block">
                <span className="flex items-baseline justify-between gap-4">
                  <span className="text-xs sm:text-sm font-medium text-[#586058]">{f.label}</span>
                  <span className="font-display text-base sm:text-lg font-medium text-[#191C19] tabular-nums">{f.fmt(v[f.key])}</span>
                </span>
                <input
                  type="range"
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={v[f.key]}
                  onChange={(e) => setV((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))}
                  style={{ "--fill": `${fill}%` } as React.CSSProperties}
                  className="range mt-2.5"
                />
              </label>
            );
          })}
        </div>
        <motion.div className="mx-auto w-full max-w-sm origin-top lg:mt-0" animate={{ rotate: tilt }} transition={{ type: "spring", stiffness: 60, damping: 7 }}>
          <Sign hung>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088]">
                ESTIMATED RETURN
              </span>
              <span className="size-2 rounded-full bg-[#4E6051]" />
            </div>
            <p className="text-xs text-[#586058]">Net annual rental yield</p>
            <p className="font-display mt-2 text-5xl sm:text-6xl font-normal text-[#191C19] tracking-tight">
              <Rolling value={r.netYield} format={pct} />
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#E6E1D8] pt-4 text-[#191C19]">
              <div>
                <dt className="text-xs text-[#889088]">Gross return</dt>
                <dd className="font-display text-base sm:text-lg font-medium mt-0.5">
                  <Rolling value={r.grossYield} format={pct} />
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#889088]">Net monthly</dt>
                <dd className="font-display text-base sm:text-lg font-medium text-[#A46944] mt-0.5">
                  <Rolling value={r.monthlyNet} format={bdt} />
                </dd>
              </div>
            </dl>
          </Sign>
        </motion.div>
      </div>
    </div>
  );
}
