"use client";

import Link from "next/link";
import { Sign } from "@/components/Sign";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="flex flex-col items-start gap-4 sm:gap-6 px-4 py-7 sm:py-16 sm:px-8 xl:px-12">
      <Sign hung className="mt-6 sm:mt-12 -rotate-3">
        <p className="type-sign text-[clamp(2.5rem,8vw,5rem)]">Out of order</p>
      </Sign>
      <h1 className="text-xl sm:text-2xl font-bold">This page didn&rsquo;t load properly.</h1>
      <p className="max-w-[52ch] text-muted">
        Try again. If it keeps happening, go back to the homes list and let us know what you were doing.
        {error.digest && <span className="mt-2 block text-sm">Reference: {error.digest}</span>}
      </p>
      <div className="flex flex-wrap gap-3">
        <button onClick={() => retry()} className="rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
          Try again
        </button>
        <Link href="/explore" className="rounded-full border-2 border-ink px-4 sm:px-6 py-3 font-bold hover:bg-ink hover:text-board">
          Browse homes
        </Link>
      </div>
    </div>
  );
}
