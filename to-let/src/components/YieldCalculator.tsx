"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";
import { bdt, computeYield } from "@/lib/data";
import { useStored } from "@/lib/storage";
import { Sign } from "./Sign";

const DEFAULTS = { value: 45000000, rent: 135000, costs: 18, vacancy: 6 };
const FIELDS = [
  { key: "value", label: "What the flat is worth", min: 5000000, max: 200000000, step: 500000, fmt: bdt },
  { key: "rent", label: "Monthly rent", min: 20000, max: 600000, step: 5000, fmt: bdt },
  { key: "costs", label: "Service charge, repairs and tax", min: 0, max: 50, step: 1, fmt: (n: number) => `${n}%` },
  { key: "vacancy", label: "Time empty between tenants", min: 0, max: 30, step: 1, fmt: (n: number) => `${n}%` },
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
  // The sign tips up as the yield improves and droops as it falls.
  const tilt = Math.max(-9, Math.min(5, (r.netYield - 4) * 1.2)) - 2;

  return (
    <div className="grid grid-cols-1 items-center gap-7 sm:gap-10 lg:grid-cols-[1.3fr_1fr]">
      <div className="space-y-4 sm:space-y-6">
        {FIELDS.map((f) => {
          const fill = ((v[f.key] - f.min) / (f.max - f.min)) * 100;
          return (
            <label key={f.key} className="block">
              <span className="flex items-baseline justify-between gap-4">
                <span className="text-muted">{f.label}</span>
                <span className="text-base sm:text-lg font-bold tabular-nums">{f.fmt(v[f.key])}</span>
              </span>
              <input
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={v[f.key]}
                onChange={(e) => setV((prev) => ({ ...prev, [f.key]: Number(e.target.value) }))}
                style={{ "--fill": `${fill}%` } as React.CSSProperties}
                className="range mt-3"
              />
            </label>
          );
        })}
      </div>
      <motion.div className="mx-auto mt-6 sm:mt-9 w-full max-w-xs origin-top lg:mt-0" animate={{ rotate: tilt }} transition={{ type: "spring", stiffness: 60, damping: 7 }}>
        <Sign hung>
          <p className="text-ink">Yearly yield after costs</p>
          <p className="type-sign mt-1 text-[clamp(3rem,9vw,5.5rem)]">
            <Rolling value={r.netYield} format={pct} />
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-4 border-t-2 border-ink pt-3 text-ink">
            <div>
              <dt className="text-sm text-muted">Before costs</dt>
              <dd className="text-base sm:text-lg font-bold">
                <Rolling value={r.grossYield} format={pct} />
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted">In hand monthly</dt>
              <dd className="text-base sm:text-lg font-bold">
                <Rolling value={r.monthlyNet} format={bdt} />
              </dd>
            </div>
          </dl>
        </Sign>
      </motion.div>
    </div>
  );
}
