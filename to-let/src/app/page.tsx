import { ArrowUpRight, Compass, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { HeroSign } from "@/components/HeroSign";
import { NeighborhoodIndex } from "@/components/NeighborhoodIndex";
import { PropertyCard } from "@/components/PropertyCard";
import { SearchPill } from "@/components/SearchPill";
import { YieldCalculator } from "@/components/YieldCalculator";
import { featured, neighborhoods, properties } from "@/lib/data";

export default function Home() {
  const [lead, ...rest] = featured;

  return (
    <div className="bg-[#FAF8F5]">
      {/* 1. Architectural Hero Section */}
      <section className="px-4 pt-6 sm:pt-10 pb-10 sm:pb-16 sm:px-8 xl:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <div className="flex items-center gap-2 mb-3 sm:mb-4">
              <span className="size-1.5 rounded-full bg-[#4E6051]" />
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#889088]">
                ARCHITECTURAL LIVING IN DHAKA
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-[#191C19] leading-[1.08]">
              Homes that elevate living.
            </h1>
            <p className="mt-4 sm:mt-6 max-w-[48ch] text-sm sm:text-base leading-relaxed text-[#586058]">
              A hand-vetted portfolio of architectural apartments and residences across Gulshan, Baridhara, Banani, Dhanmondi, and Uttara. Every space surveyed, photographed, and leased with absolute clarity.
            </p>
            <div className="mt-7 sm:mt-9">
              <SearchPill />
            </div>
          </div>
          <HeroSign homes={featured} />
        </div>
      </section>

      {/* 2. Architectural Metrics Row */}
      <section className="border-y border-[#E6E1D8] bg-white">
        <div className="px-4 py-8 sm:px-8 sm:py-12 xl:px-12">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
            <div className="sm:border-r sm:border-[#E6E1D8] sm:pr-6">
              <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#191C19] tracking-tight block">
                {properties.length}+
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#889088] mt-1 block">
                Vetted Residences
              </span>
              <p className="text-xs text-[#586058] mt-1 hidden sm:block">Every residence visited & documented</p>
            </div>
            <div className="sm:border-r sm:border-[#E6E1D8] sm:pr-6">
              <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#191C19] tracking-tight block">
                21
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#889088] mt-1 block">
                Daily Private Tours
              </span>
              <p className="text-xs text-[#586058] mt-1 hidden sm:block">Guided with personalized discretion</p>
            </div>
            <div className="sm:border-r sm:border-[#E6E1D8] sm:pr-6">
              <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#191C19] tracking-tight block">
                98%
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#889088] mt-1 block">
                Tenant Retention
              </span>
              <p className="text-xs text-[#586058] mt-1 hidden sm:block">Diplomatic & executive tenants</p>
            </div>
            <div>
              <span className="font-display text-3xl sm:text-4xl lg:text-5xl font-normal text-[#191C19] tracking-tight block">
                0%
              </span>
              <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#889088] mt-1 block">
                Photo Discrepancy
              </span>
              <p className="text-xs text-[#586058] mt-1 hidden sm:block">100% verified physical spaces</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Residences Collection */}
      <section className="px-4 py-12 sm:px-8 xl:px-12 sm:py-20">
        <div className="mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
              CURATED COLLECTION
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19]">
              Featured residences
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#586058]">
              Selected for exceptional architectural poise, natural light, and refined finishes.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#E6E1D8] bg-white px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#191C19] hover:bg-[#191C19] hover:text-[#FAF8F5] transition-all duration-300 shadow-xs"
          >
            Explore all {properties.length} homes <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 xl:grid-cols-3">
          <div className="md:col-span-2">
            <PropertyCard property={lead} wide />
          </div>
          {rest.map((p) => (
            <PropertyCard key={p.slug} property={p} />
          ))}
        </div>
      </section>

      {/* 4. The Atelier Standard / Curation Philosophy */}
      <section className="border-t border-[#E6E1D8] bg-white px-4 py-12 sm:px-8 sm:py-20 xl:px-12">
        <div className="max-w-2xl mb-10 sm:mb-14">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            THE ATELIER STANDARD
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19] leading-[1.15]">
            We curate with clarity. We lease with care.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#586058]">
            Renting in Dhaka has historically been fraught with ambiguity. We replace chaos with architectural stewardship and transparent agreements.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-6 sm:p-8">
            <div className="size-10 rounded-full border border-[#E6E1D8] bg-white grid place-items-center text-[#191C19] mb-5">
              <ShieldCheck className="size-5 text-[#4E6051]" />
            </div>
            <span className="text-xs font-mono text-[#889088] block mb-1">01</span>
            <h3 className="font-display text-xl font-normal text-[#191C19] mb-2">
              Physical Verification
            </h3>
            <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
              Every residence is physically measured, sound-checked, and inspected for water pressure, electrical loads, and structural integrity before listing.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-6 sm:p-8">
            <div className="size-10 rounded-full border border-[#E6E1D8] bg-white grid place-items-center text-[#191C19] mb-5">
              <Sparkles className="size-5 text-[#A46944]" />
            </div>
            <span className="text-xs font-mono text-[#889088] block mb-1">02</span>
            <h3 className="font-display text-xl font-normal text-[#191C19] mb-2">
              Architectural Standard
            </h3>
            <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
              We decline 70% of submissions to prioritize spaces with ample cross-ventilation, generous ceiling heights, quality masonry, and private outlooks.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-6 sm:p-8">
            <div className="size-10 rounded-full border border-[#E6E1D8] bg-white grid place-items-center text-[#191C19] mb-5">
              <Compass className="size-5 text-[#191C19]" />
            </div>
            <span className="text-xs font-mono text-[#889088] block mb-1">03</span>
            <h3 className="font-display text-xl font-normal text-[#191C19] mb-2">
              Concierge Leasing
            </h3>
            <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
              From diplomatic lease drafting to utility onboarding and key handover, our bilingual concierge manages every transition with quiet precision.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Neighborhood Sanctuaries */}
      <NeighborhoodIndex
        items={neighborhoods.map((n) => ({ ...n, count: properties.filter((p) => p.neighborhood === n.name).length }))}
      />

      {/* 6. Owner Advisory & Yield Studio */}
      <section id="owners" className="scroll-mt-20 px-4 py-12 sm:px-8 xl:px-12 sm:py-20">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            PROPERTY OWNER ADVISORY
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19]">
            Own an exceptional space? Estimate your return.
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-[#586058]">
            Adjust the sliders to project net annual yield after service charges, vacancy, and maintenance. When ready,{" "}
            <Link href="/list-your-home" className="font-medium text-[#191C19] underline decoration-[#E6E1D8] underline-offset-4 hover:decoration-[#191C19]">
              submit your residence to our collection
            </Link>
            .
          </p>
        </div>
        <YieldCalculator />
      </section>
    </div>
  );
}
