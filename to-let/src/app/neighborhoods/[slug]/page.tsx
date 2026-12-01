import { ArrowLeft, ArrowUpRight, Check, Map as MapIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyCard } from "@/components/PropertyCard";
import { bdt, getNeighborhood, homesIn, neighborhoods } from "@/lib/data";

export function generateStaticParams() {
  return neighborhoods.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: PageProps<"/neighborhoods/[slug]">): Promise<Metadata> {
  const n = getNeighborhood((await params).slug);
  return n ? { title: `${n.name} Neighborhood Guide | Tolet Atelier`, description: n.intro } : {};
}

export default async function NeighborhoodPage({ params }: PageProps<"/neighborhoods/[slug]">) {
  const n = getNeighborhood((await params).slug);
  if (!n) notFound();
  const homes = homesIn(n.name);
  const rents = homes.map((h) => h.rent);
  const others = neighborhoods.filter((x) => x.slug !== n.slug);

  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <article className="px-4 pt-6 pb-12 sm:pb-20 sm:px-8 xl:px-12">
        <Link
          href="/neighborhoods"
          className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] uppercase text-[#889088] hover:text-[#191C19] transition-colors mb-4"
        >
          <ArrowLeft className="size-3.5" /> All Enclaves
        </Link>

        {/* Hero Enclave Banner */}
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-[#EBE5DC] sm:aspect-[21/9] shadow-[0_12px_36px_rgba(25,28,25,0.06)]">
          <Image
            src={n.image}
            alt={n.name}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#191C19]/85 via-[#191C19]/30 to-transparent" />
          <div className="absolute inset-x-5 bottom-5 text-[#FAF8F5] sm:inset-x-8 sm:bottom-8">
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-white/70 block mb-1">
              DHAKA ENCLAVE DOSSIER
            </span>
            <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-normal tracking-tight text-white">
              {n.name}
            </h1>
            <p className="mt-2 max-w-[50ch] text-xs sm:text-base text-white/85 font-normal leading-relaxed">
              {n.tagline}
            </p>
          </div>
        </div>

        {/* Architectural metrics row */}
        <dl className="mt-6 sm:mt-8 grid grid-cols-2 gap-3 sm:gap-4 sm:grid-cols-4">
          {[
            ["Available Residences", String(homes.length)],
            ["Rental Threshold", rents.length ? bdt(Math.min(...rents)) : "On request"],
            ["Upper Bound", rents.length ? bdt(Math.max(...rents)) : "On request"],
            ["Enclave Coordinates", `${n.lat.toFixed(3)}° N, ${n.lng.toFixed(3)}° E`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-[#E6E1D8] bg-white p-4 sm:p-5 shadow-2xs">
              <dt className="text-[10px] font-semibold tracking-[0.16em] uppercase text-[#889088]">{k}</dt>
              <dd className="font-display mt-1 text-base sm:text-xl font-medium text-[#191C19]">{v}</dd>
            </div>
          ))}
        </dl>

        {/* Narrative & Guide Content */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-8">
              <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-2">
                OVERVIEW & CHARACTER
              </span>
              <p className="font-display text-xl sm:text-2xl font-normal leading-relaxed text-[#191C19]">
                {n.intro}
              </p>
            </div>

            <div className="space-y-6 border-t border-[#E6E1D8] pt-6">
              <div>
                <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#889088] mb-2">
                  CONNECTIVITY & COMMUTE
                </h2>
                <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
                  {n.gettingAround}
                </p>
              </div>

              <div>
                <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#889088] mb-2">
                  DAILY RHYTHM & LIVING
                </h2>
                <p className="text-xs sm:text-sm text-[#586058] leading-relaxed">
                  {n.dailyLife}
                </p>
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-6 shadow-xs">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              SUITABILITY PROFILE
            </span>
            <h2 className="font-display text-lg font-normal text-[#191C19] mb-4">
              An ideal enclave if you value
            </h2>
            <ul className="space-y-1">
              {n.goodFor.map((g) => (
                <li key={g} className="flex items-center gap-3 border-b border-[#E6E1D8] py-2.5 text-xs sm:text-sm text-[#191C19] font-medium last:border-0">
                  <div className="grid size-5 shrink-0 place-items-center rounded-full bg-[#4E6051]/10 text-[#4E6051]">
                    <Check className="size-3" />
                  </div>
                  <span>{g}</span>
                </li>
              ))}
            </ul>
            <Link
              href={`/explore?q=${encodeURIComponent(n.name)}`}
              className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#191C19] px-5 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
            >
              <MapIcon className="size-3.5" /> View {n.name} on Atelier Map
            </Link>
          </aside>
        </div>

        {/* Homes in this Neighborhood */}
        <section className="mt-14 sm:mt-20 border-t border-[#E6E1D8] pt-10">
          <div className="mb-6">
            <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
              CURATED RESIDENCES
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19]">
              For lease in {n.name}
            </h2>
          </div>

          {homes.length ? (
            <div className="grid grid-cols-1 gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {homes.map((p) => (
                <PropertyCard key={p.slug} property={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6E1D8] bg-white p-8 text-center max-w-lg mx-auto">
              <p className="font-display text-lg text-[#191C19]">No residences currently available</p>
              <p className="mt-1 text-xs text-[#586058]">
                We continually survey new opportunities. Inquire with our advisory desk or browse adjacent enclaves.
              </p>
            </div>
          )}
        </section>

        {/* Adjacent Enclaves */}
        <section className="mt-14 sm:mt-20 border-t border-[#E6E1D8] pt-10">
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#889088] block mb-1">
            CONTINUE EXPLORING
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-normal text-[#191C19] mb-4">
            Other Dhaka Enclaves
          </h2>
          <ul className="flex flex-wrap gap-2.5">
            {others.map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/neighborhoods/${o.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E6E1D8] bg-white px-4 py-2 text-xs font-medium text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs"
                >
                  {o.name} <ArrowUpRight className="size-3 text-[#889088]" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
