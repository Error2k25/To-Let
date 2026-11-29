import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { bdt, homesIn, neighborhoods } from "@/lib/data";

export const metadata: Metadata = {
  title: "Neighborhoods",
  description: "Guides to renting in Gulshan, Dhanmondi, Baridhara and Uttara: what each area is like, how to get around, and the homes available now.",
};

export default function NeighborhoodsPage() {
  return (
    <>
      <PageHeader title="Choose the street first" intro="Where you live in Dhaka decides your commute, your evenings and your rent. Here's what each area is really like." />
      <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:gap-y-10 px-4 pb-7 sm:pb-16 sm:px-8 md:grid-cols-2 xl:px-12">
        {neighborhoods.map((n) => {
          const homes = homesIn(n.name);
          const rents = homes.map((h) => h.rent);
          return (
            <Link key={n.slug} href={`/neighborhoods/${n.slug}`} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-surface">
                <Image src={n.image} alt={n.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <h2 className="type-sign absolute bottom-5 left-5 text-[clamp(2.2rem,5vw,4rem)] text-board">{n.name}</h2>
              </div>
              <p className="mt-3 text-base sm:text-lg font-semibold">{n.tagline}</p>
              <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
                <span>
                  {homes.length} {homes.length === 1 ? "home" : "homes"} available
                </span>
                {rents.length > 0 && (
                  <span>
                    {bdt(Math.min(...rents))} to {bdt(Math.max(...rents))} a month
                  </span>
                )}
              </p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
