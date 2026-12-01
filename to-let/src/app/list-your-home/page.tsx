import { CheckCircle2, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { ListHomeForm } from "@/components/ListHomeForm";
import { PageHeader } from "@/components/PageHeader";
import { YieldCalculator } from "@/components/YieldCalculator";

export const metadata: Metadata = {
  title: "Private Owner Advisory & Listing | Tolet Atelier",
  description: "Rent out your flat or residence in Dhaka with Tolet Atelier. We inspect, photograph, and curate, bringing you tenants who appreciate quality living.",
};

const steps = [
  ["01", "Initial Specifications", "Share the property location, spatial proportions, and anticipated rental yield. Completed in under two minutes."],
  ["02", "Curated Architectural Survey", "An Atelier advisor conducts an in-person spatial audit, inspecting climate, backup generators, and finishes before professional architectural photography."],
  ["03", "Private Listing Publication", "Review and approve your bespoke residence presentation and narrative before public or discreet private placement."],
  ["04", "Vetted Private Viewings", "We manage private showings, credential tenant backgrounds, and present qualified candidates directly for your selection."],
];

export default function ListYourHomePage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="OWNER ADVISORY & CURATION"
        title="Let your residence with Tolet."
        intro="Distinguished property owners in Gulshan, Dhanmondi, Baridhara, and Banani partner with Atelier for verified occupancy, discreet representation, and vetted tenants."
      />

      {/* 4-step process row */}
      <section className="px-4 pb-12 sm:pb-16 sm:px-8 xl:px-12">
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

      {/* Form Section */}
      <section className="border-t border-[#E6E1D8] px-4 py-12 sm:px-8 sm:py-20 xl:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.5fr] items-start">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
              PORTFOLIO INTAKE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
              Tell us about the residence.
            </h2>
            <p className="mt-3 max-w-[44ch] text-xs sm:text-sm text-[#586058] leading-relaxed">
              We arrange an in-person architectural appraisal. Your listing remains private until you have personally approved all details.
            </p>

            <div className="mt-8 space-y-4 rounded-2xl border border-[#E6E1D8] bg-white p-6 shadow-2xs">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
                THE ATELIER PROMISE
              </span>
              <div className="flex items-start gap-3 text-xs text-[#586058]">
                <ShieldCheck className="size-4 shrink-0 text-[#4E6051] mt-0.5" />
                <span>Zero unsolicited public calls — all inquiries are screened through our desk.</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-[#586058]">
                <CheckCircle2 className="size-4 shrink-0 text-[#4E6051] mt-0.5" />
                <span>High-resolution architectural photography provided at zero upfront fee.</span>
              </div>
              <div className="flex items-start gap-3 text-xs text-[#586058]">
                <Sparkles className="size-4 shrink-0 text-[#4E6051] mt-0.5" />
                <span>Formal tenancy agreements adhering to Supreme Court and diplomatic protocols.</span>
              </div>
            </div>
          </div>

          <ListHomeForm />
        </div>
      </section>

      {/* Yield Calculator Section */}
      <section id="calculator" className="scroll-mt-20 border-t border-[#E6E1D8] px-4 py-12 sm:px-8 sm:py-20 xl:px-12">
        <div className="max-w-2xl mb-8">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            FINANCIAL PERFORMANCE
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-normal text-[#191C19] tracking-tight">
            Estimate your net rental yield.
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#586058] leading-relaxed">
            Adjust property valuation, monthly rental benchmarks, and annual maintenance reserves to forecast long-term capitalization.
          </p>
        </div>
        <YieldCalculator />
      </section>
    </div>
  );
}
