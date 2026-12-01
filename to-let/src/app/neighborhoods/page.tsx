import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { bdt, homesIn, neighborhoods } from "@/lib/data";

export const metadata: Metadata = {
  title: "Dhaka Neighborhood Guides | Tolet Atelier",
  description: "Guides to renting in Gulshan, Dhanmondi, Baridhara and Uttara: what each area is like, how to get around, and the residences available now.",
};

export default function NeighborhoodsPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="DHAKA ENCLAVES & RESIDENTIAL DISTRICTS"
        title="Choose the street first."
        intro="Where you reside in Dhaka defines your daily rhythm, sanctuary, and community. Discover our architectural guides to the city's most distinguished residential enclaves."
      />
      <div className="grid grid-cols-1 gap-6 sm:gap-8 px-4 pb-12 sm:pb-20 sm:px-8 md:grid-cols-2 xl:px-12">
        {neighborhoods.map((n) => {
          const homes = homesIn(n.name);
          const rents = homes.map((h) => h.rent);
          return (
            <Link
              key={n.slug}
              href={`/neighborhoods/${n.slug}`}
              className="group block rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white overflow-hidden shadow-[0_4px_24px_rgba(25,28,25,0.03)] hover:shadow-[0_16px_40px_rgba(25,28,25,0.08)] transition-all duration-500"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-[#EBE5DC]">
                <Image
                  src={n.image}
                  alt={n.name}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#191C19]/85 via-[#191C19]/25 to-transparent" />

                <div className="absolute top-4 left-4">
                  <span className="rounded-full bg-[#FAF8F5]/90 backdrop-blur-md px-3 py-1 text-[10px] font-semibold tracking-wider uppercase text-[#191C19] border border-white/40 shadow-xs">
                    {homes.length} {homes.length === 1 ? "Residence" : "Residences"}
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-white/70 block mb-0.5">
                      ENCLAVE GUIDE
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-normal text-[#FAF8F5] tracking-tight">
                      {n.name}
                    </h2>
                  </div>
                  <div className="grid size-10 place-items-center rounded-full bg-white/90 text-[#191C19] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="size-4" />
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <p className="font-display text-base sm:text-lg text-[#191C19] font-normal leading-snug">
                  {n.tagline}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-[#E6E1D8] pt-3.5 text-xs text-[#586058]">
                  <span>
                    {rents.length > 0 ? (
                      <>
                        <span className="text-[10px] uppercase tracking-wider text-[#889088] block">Price Band</span>
                        <span className="font-semibold text-[#191C19] tabular-nums">
                          {bdt(Math.min(...rents))} &ndash; {bdt(Math.max(...rents))}
                        </span>
                      </>
                    ) : (
                      "Residences on request"
                    )}
                  </span>
                  <span className="text-right">
                    <span className="text-[10px] uppercase tracking-wider text-[#889088] block">Coordinates</span>
                    <span className="font-mono text-[11px] text-[#586058]">
                      {n.lat.toFixed(2)}°N, {n.lng.toFixed(2)}°E
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
