import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "How It Works | Tolet Atelier",
  description: "How renting with Tolet Atelier works: browse surveyed residences, book private hosted viewings, and move in with total clarity.",
};

const steps = [
  ["01", "Browse & Curate", "Every residence on Atelier has been verified in person. Bookmark candidate homes to your private dossier and compare spatial specifications side by side."],
  ["02", "Reserve a Private Viewing", "Select a convenient date and private time slot directly from the residence dossier for immediate confirmation."],
  ["03", "Walkthrough with an Atelier Host", "Our concierge meets you at the gate to escort you through the property, answering building, generator, and utility inquiries."],
  ["04", "Formalize & Settle", "Upon bilateral agreement with the property owner, execute standard tenancy documentation with verified advance and security terms."],
];

const checks = [
  "Water pressure across all levels and subterranean pump operations",
  "Dedicated gas pipelines versus LPG cylinder infrastructure",
  "Standby diesel generator coverage (elevators, common areas, apartment power)",
  "Elevator servicing certifications and private parking ingress/egress",
  "Diurnal natural light and acoustic insulation from thoroughfares",
  "Fibre-optic high-speed internet availability and carrier signal strength",
  "Waterproofing, moisture detection, and bathroom sanitary fitting condition",
];

const costs = [
  ["Advance Rental", "Typically one to three months of advance rental upon signing, adjusted chronologically against future tenancy periods."],
  ["Security Deposit", "Generally one month of rental, held in escrow and fully refundable upon conclusion of tenancy in prime condition."],
  ["Building Service Charge", "Covers elevator maintenance, security personnel, custodial cleaning, and standby generator fuel."],
  ["Utility Provisions", "Sub-metered or prepaid electricity per apartment. Municipal water and domestic gas billed per building association rules."],
];

export default function HowItWorksPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="RESIDENTIAL LEASING PROTOCOL"
        title="Renting, without the guesswork."
        intro="Atelier is designed for discerning tenants who value verified architectural integrity and calm, hosted viewings over unvetted listings."
      />

      {/* 4-Step Process Grid */}
      <section className="px-4 pb-12 sm:pb-20 sm:px-8 xl:px-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map(([num, title, body]) => (
            <div
              key={title}
              className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs transition-all duration-300 hover:shadow-md"
            >
              <span className="font-display text-2xl sm:text-3xl font-normal text-[#4E6051] block mb-3">
                {num}
              </span>
              <h2 className="font-display text-base sm:text-lg font-normal text-[#191C19] leading-snug">
                {title}
              </h2>
              <p className="mt-2 text-xs text-[#586058] leading-relaxed">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Verification Matrix (Dark Architectural Band) */}
      <section className="bg-[#191C19] text-[#FAF8F5] px-4 py-14 sm:py-20 sm:px-8 xl:px-12">
        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:grid-cols-[1fr_1.4fr] items-start">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-white/60 block mb-1">
              THE 7-POINT ATELIER STANDARD
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#FAF8F5] tracking-tight">
              What we inspect on every physical survey.
            </h2>
            <p className="mt-3 max-w-[44ch] text-xs sm:text-sm text-[#889088] leading-relaxed">
              Before any residence is presented in our portfolio, an Atelier advisor conducts an in-person audit of the mechanical and environmental conditions photography cannot capture.
            </p>
          </div>

          <ul className="space-y-1">
            {checks.map((c) => (
              <li
                key={c}
                className="flex items-center gap-3 border-b border-white/10 py-3.5 text-xs sm:text-sm font-normal text-[#FAF8F5]/90 last:border-0"
              >
                <div className="grid size-5 shrink-0 place-items-center rounded-full bg-[#4E6051]/30 text-[#FAF8F5]">
                  <Check className="size-3" />
                </div>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Cost Transparency */}
      <section className="border-t border-[#E6E1D8] px-4 py-12 sm:py-20 sm:px-8 xl:px-12">
        <div className="max-w-2xl mb-8">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FINANCIAL TRANSPARENCY
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Standard leasing commitments.
          </h2>
          <p className="mt-2 max-w-[60ch] text-xs sm:text-sm text-[#586058] leading-relaxed">
            Every property owner establishes specific leasing terms clearly detailed on each residence page. Below are standard practices for Dhaka residential tenancies.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2">
          {costs.map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs">
              <h3 className="font-display text-base sm:text-lg font-normal text-[#191C19] mb-1.5">{k}</h3>
              <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">{v}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final Action CTA */}
      <section className="border-t border-[#E6E1D8] flex flex-col items-start gap-4 sm:gap-6 px-4 py-10 sm:py-16 sm:px-8 md:flex-row md:items-center md:justify-between xl:px-12">
        <div>
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
            BEGIN YOUR SEARCH
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
            Ready to discover exceptional living?
          </h3>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/explore"
            className="rounded-full bg-[#191C19] px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
          >
            Explore Residences
          </Link>
          <Link
            href="/faq"
            className="rounded-full border border-[#E6E1D8] bg-white px-7 py-3 text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
          >
            Review FAQ
          </Link>
        </div>
      </section>
    </div>
  );
}
