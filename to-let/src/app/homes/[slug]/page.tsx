import { ArrowLeft, Check, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyCard, SaveButton } from "@/components/PropertyCard";
import { PropertyGallery } from "@/components/PropertyGallery";
import { Sign } from "@/components/Sign";
import { TourModal } from "@/components/TourModal";
import { bdt, getProperty, properties } from "@/lib/data";

export function generateStaticParams() {
  return properties.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/homes/[slug]">): Promise<Metadata> {
  const p = getProperty((await params).slug);
  return p ? { title: `${p.title} • ${p.neighborhood} | Tolet Atelier`, description: p.summary } : {};
}

export default async function HomePage({ params }: PageProps<"/homes/[slug]">) {
  const p = getProperty((await params).slug);
  if (!p) notFound();
  const nearby = properties.filter((x) => x.slug !== p.slug && (x.neighborhood === p.neighborhood || x.category === p.category)).slice(0, 3);
  const available = new Date(p.available).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <article className="px-4 pt-6 pb-12 sm:pb-20 sm:px-8 xl:px-12">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#889088] hover:text-[#191C19] transition-colors mb-4"
        >
          <ArrowLeft className="size-3.5" /> All Residences
        </Link>

        <header className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088]">
                {p.category.toUpperCase()} • {p.neighborhood}, DHAKA
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#4E6051]/10 px-2.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#4E6051] uppercase">
                <ShieldCheck className="size-3" /> Atelier Verified
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19] tracking-tight">
              {p.title}
            </h1>
          </div>
          <SaveButton slug={p.slug} className="shrink-0" />
        </header>

        <PropertyGallery images={p.images} title={p.title} />

        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            {/* Architectural specs grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
              {[
                ["Bedrooms", `${p.beds} Suites`],
                ["Bathrooms", `${p.baths} Full Baths`],
                ["Spatial Area", `${p.sqft.toLocaleString()} sq ft`],
                ["Occupancy", available],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl border border-[#E6E1D8] bg-white p-4">
                  <dt className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088]">{k}</dt>
                  <dd className="font-display mt-1 text-base sm:text-lg font-medium text-[#191C19]">{v}</dd>
                </div>
              ))}
            </div>

            <div className="mt-8 sm:mt-10">
              <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#889088] mb-3">
                RESIDENCE OVERVIEW
              </h2>
              <p className="font-display text-xl sm:text-2xl font-normal leading-relaxed text-[#191C19]">
                {p.summary}
              </p>
            </div>

            <div className="mt-10 sm:mt-12">
              <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#889088] mb-4">
                ARCHITECTURAL SPECIFICATIONS & AMENITIES
              </h2>
              <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-3 border-b border-[#E6E1D8] py-3 text-xs sm:text-sm text-[#586058] font-medium">
                    <div className="grid size-5 place-items-center rounded-full bg-[#4E6051]/10 text-[#4E6051]">
                      <Check className="size-3" />
                    </div>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside className="h-fit pt-2 lg:sticky lg:top-24">
            <Sign hung>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-[#889088]">
                  TO-LET ATELIER
                </span>
                <span className="size-1.5 rounded-full bg-[#4E6051]" />
              </div>
              <p className="font-bangla text-xs text-[#586058]" lang="bn">
                বাসা ভাড়া হবে
              </p>
              <div className="mt-3 border-t border-[#E6E1D8] pt-3 flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#889088] block">Monthly Rent</span>
                  <span className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">{bdt(p.rent)}</span>
                </div>
                <span className="text-xs text-[#586058] font-medium">Fixed terms</span>
              </div>
            </Sign>

            <div className="mt-6">
              <TourModal slug={p.slug} title={p.title} />
            </div>

            <div className="mt-6 rounded-2xl border border-[#E6E1D8] bg-white p-4">
              <span className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088] block mb-1">
                LEASING PROTOCOL
              </span>
              <p className="text-xs text-[#586058] leading-relaxed">
                Diplomatic and standard residential leases typically require two months advance rental and one month security deposit upon signing.
              </p>
            </div>
          </aside>
        </div>

        {nearby.length > 0 && (
          <section className="mt-16 sm:mt-24 border-t border-[#E6E1D8] pt-12">
            <div className="mb-8">
              <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
                CURATED COMPANION SPACES
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
                Similar residences in {p.neighborhood}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 xl:grid-cols-3">
              {nearby.map((x) => (
                <PropertyCard key={x.slug} property={x} />
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
