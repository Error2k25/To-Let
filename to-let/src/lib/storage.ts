"use client";

import { useCallback, useSyncExternalStore } from "react";

const EVENT = "tolet-storage";
const cache = new Map<string, { raw: string | null; value: unknown }>();

function read<T>(key: string, fallback: T): T {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value as T;
  let value: T = fallback;
  try {
    if (raw) value = JSON.parse(raw) as T;
  } catch {}
  cache.set(key, { raw, value });
  return value;
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** Write outside React (e.g. from lib/auth.ts); every useStored(key) re-renders. */
export function writeStored<T>(key: string, value: T | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

export const readStored = read;

/** localStorage-backed state shared across every component using the same key. */
export function useStored<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, fallback), () => fallback);
  const set = useCallback(
    (next: (prev: T) => T) => {
      try {
        localStorage.setItem(key, JSON.stringify(next(read(key, fallback))));
      } catch {}
      window.dispatchEvent(new Event(EVENT));
    },
    [key, fallback],
  );
  return [value, set] as const;
}

const NO_SAVED: string[] = [];
export function useSaved() {
  const [saved, setSaved] = useStored("tolet:saved", NO_SAVED);
  const toggle = useCallback(
    (slug: string) => setSaved((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug])),
    [setSaved],
  );
  return { saved, toggle };
}

export type Tour = { slug: string; date: string; time: string; name: string };
const NO_TOURS: Tour[] = [];
export const useTours = () => useStored("tolet:tours", NO_TOURS);
