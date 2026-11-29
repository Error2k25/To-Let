"use client";

import { useCallback, useState, useEffect } from "react";
import type { Lang } from "./dictionary";

const LANG_KEY = "tolet-lang";
const DEFAULT_LANG: Lang = "en";

export function useLanguage() {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  // Hydrate language from localStorage on the client only, so SSR and client
  // render the same initial HTML (avoids hydration mismatch).
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_KEY);
      if (stored === "en" || stored === "bn") {
        setLangState(stored);
      }
    } catch {}
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {}
  }, []);

  return { lang, setLang };
}
