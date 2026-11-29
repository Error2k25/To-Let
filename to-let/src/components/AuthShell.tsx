import Image from "next/image";
import { properties } from "@/lib/data";
import { Sign } from "./Sign";

/** Split layout for login / register: photo + hung sign on the left (desktop), form on the right. */
export function AuthShell({ title, intro, sign, children }: { title: string; intro: string; sign: [string, string]; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr]">
      <div className="relative hidden overflow-hidden bg-lagoon lg:block">
        <Image src={properties[2].images[0]} alt="" fill priority sizes="50vw" className="object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-lagoon via-lagoon/30 to-transparent" />
        <Sign hung className="absolute top-24 left-12 w-[260px] -rotate-3">
          <p className="type-sign text-5xl sm:text-6xl">{sign[0]}</p>
          <p className="font-bangla mt-1 text-base sm:text-lg text-ink" lang="bn">
            {sign[1]}
          </p>
        </Sign>
        <p className="absolute right-12 bottom-12 left-12 max-w-[32ch] text-lg sm:text-xl font-semibold text-board">Save homes, book tours and keep everything in one place.</p>
      </div>
      <div className="flex items-start justify-center px-4 py-5 sm:py-10 sm:px-8 lg:items-center">
        <div className="w-full max-w-md">
          <h1 className="type-sign text-[clamp(2.2rem,6vw,4rem)]">{title}</h1>
          <p className="mt-2 text-muted">{intro}</p>
          <div className="mt-6 sm:mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
