import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Sign } from "@/components/Sign";
import { properties } from "@/lib/data";

export const metadata: Metadata = {
  title: "About Our Studio | Tolet Atelier",
  description: "Tolet Atelier is Dhaka's premier residential leasing and curation practice, personally vetting every residence before presentation.",
};

const principles = [
  ["01", "In-Person Spatial Audits", "No residence enters our catalogue until an Atelier advisor has verified plumbing pressures, emergency power infrastructure, and architectural condition in person."],
  ["02", "Unvarnished Photography & Pricing", "Every photograph portrays the exact residence you tour, and published rents reflect authentic, verified owner agreements with complete fee transparency."],
  ["03", "Excellence Over Volume", "We deliberately curate a focused collection of residences we can personally vouch for, rather than unverified volume across the city."],
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="STUDIO & CURATION PHILOSOPHY"
        title="We started with the sign."
        intro="Anyone who has hunted for a residence in Dhaka knows the hand-painted To-Let board on the gate, the phone number, and the quiet hope that the interior matches the facade. Tolet Atelier honors the sign while elevating every standard behind it."
      />

      {/* Narrative Hero Split */}
      <section className="grid grid-cols-1 items-center gap-8 sm:gap-12 px-4 pb-12 sm:pb-20 sm:px-8 lg:grid-cols-2 xl:px-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-[#EBE5DC] shadow-[0_12px_36px_rgba(25,28,25,0.06)]">
          <Image
            src={properties[4].images[1]}
            alt="Interior of curated Dhaka residence"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191C19]/60 via-transparent to-transparent" />
          <Sign className="absolute bottom-4 left-4 w-max sm:bottom-6 sm:left-6">
            <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#889088] block">
              DHAKA ATELIER
            </span>
            <p className="font-bangla text-xs text-[#586058] mt-0.5" lang="bn">
              বাসা ভাড়া হবে
            </p>
          </Sign>
        </div>

        <div className="space-y-5">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block">
            THE ATELIER PURPOSE
          </span>
          <p className="font-display text-2xl sm:text-3xl font-normal text-[#191C19] leading-snug">
            Renting in Dhaka historically meant chasing phone numbers on metal gates and navigating unverified expectations.
          </p>
          <div className="space-y-4 text-xs sm:text-sm text-[#586058] leading-relaxed">
            <p>
              Tolet conducts the primary inspection on your behalf. We verify spatial floor plans, standby generation, maintenance charges, and acoustic environments before presenting a residence online.
            </p>
            <p>
              When scheduling a private viewing, an Atelier host personally greets you at the residence to facilitate a calm, thorough walkthrough.
            </p>
          </div>
          <div className="pt-2">
            <span className="inline-block rounded-full bg-white border border-[#E6E1D8] px-4 py-1.5 text-xs font-mono text-[#586058] shadow-2xs">
              Active Districts: Gulshan • Dhanmondi • Baridhara • Uttara
            </span>
          </div>
        </div>
      </section>

      {/* Principles Section */}
      <section className="border-t border-[#E6E1D8] px-4 py-12 sm:py-20 sm:px-8 xl:px-12">
        <div className="max-w-2xl mb-10">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            CORE COVENANTS
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            What we hold ourselves to.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-3">
          {principles.map(([num, k, v]) => (
            <div
              key={k}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs transition-all duration-300 hover:shadow-md"
            >
              <span className="font-display text-2xl sm:text-3xl font-normal text-[#4E6051] block mb-3">
                {num}
              </span>
              <h3 className="font-display text-base sm:text-lg font-normal text-[#191C19] mb-2 leading-snug">
                {k}
              </h3>
              <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
                {v}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Footer Row */}
      <section className="border-t border-[#E6E1D8] flex flex-wrap items-center gap-3 px-4 py-10 sm:py-16 sm:px-8 xl:px-12">
        <Link
          href="/explore"
          className="rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
        >
          Explore Residences
        </Link>
        <Link
          href="/contact"
          className="rounded-full border border-[#E6E1D8] bg-white px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
        >
          Inquire With Atelier
        </Link>
      </section>
    </div>
  );
}
