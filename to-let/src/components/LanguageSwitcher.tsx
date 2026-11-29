"use client";

import { useLanguage } from "@/lib/i18n/useLanguage";
import { type Lang } from "@/lib/i18n/dictionary";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <button
      onClick={() => setLang(lang === "en" ? "bn" : "en")}
      className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-board px-3 py-1.5 text-xs font-bold text-ink hover:bg-accent hover:text-ink transition-colors"
      aria-label="Switch language"
    >
      <Globe className="size-4" />
      <span>{lang === "en" ? "English" : "বাংলা"}</span>
    </button>
  );
}
