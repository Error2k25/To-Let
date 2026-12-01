import Image from "next/image";
import { properties } from "@/lib/data";
import { Sign } from "./Sign";

/** Architectural split layout for authentication: curated visual imagery on the left, refined form on the right. */
export function AuthShell({
  title,
  intro,
  sign,
  children,
}: {
  title: string;
  intro: string;
  sign: [string, string];
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 min-h-[calc(100dvh-4rem)] bg-[#FAF8F5] lg:grid-cols-[1fr_1.1fr]">
      {/* Visual Editorial Left Panel */}
      <div className="relative hidden overflow-hidden bg-[#191C19] lg:block">
        <Image
          src={properties[2].images[0]}
          alt="Curated Dhaka Residence"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#191C19] via-[#191C19]/35 to-transparent" />

        <Sign hung className="absolute top-20 left-12 w-[280px]">
          <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#889088] block">
            DHAKA ATELIER
          </span>
          <p className="font-display text-2xl font-normal text-[#191C19] mt-0.5">{sign[0]}</p>
          <p className="font-bangla mt-1 text-sm text-[#586058]" lang="bn">
            {sign[1]}
          </p>
        </Sign>

        <div className="absolute right-12 bottom-12 left-12 max-w-[34ch] text-[#FAF8F5]">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-white/50 block mb-2">
            PRIVATE DOSSIER & ACCESS
          </span>
          <p className="font-display text-xl sm:text-2xl font-normal leading-snug">
            Curate shortlisted residences, reserve private walkthroughs, and oversee tenancy agreements.
          </p>
        </div>
      </div>

      {/* Form Content Right Panel */}
      <div className="flex items-center justify-center px-4 py-8 sm:py-14 sm:px-8 xl:px-12">
        <div className="w-full max-w-md rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-6 sm:p-10 shadow-xs">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            ATELIER CREDENTIALS
          </span>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-normal text-[#191C19] tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#586058] leading-relaxed">
            {intro}
          </p>
          <div className="mt-6 sm:mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
