import { ArrowUpRight } from "lucide-react";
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
    <>
      <section className="grid grid-cols-1 items-center gap-6 sm:gap-8 px-4 pt-4 sm:pt-6 pb-6 sm:pb-12 sm:px-8 xl:px-12 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pt-8">
        <div>
          <h1 className="type-sign text-[clamp(2.4rem,7vw,6.5rem)]">
            Your next home in Dhaka.
          </h1>
          <p className="mt-3 max-w-[46ch] text-base leading-relaxed text-muted sm:mt-5">
            {properties.length} apartments and houses in Gulshan, Dhanmondi, Baridhara and Uttara. We walk through every one before it goes up.
          </p>
          <div className="mt-5 sm:mt-7">
            <SearchPill />
          </div>
        </div>
        <HeroSign homes={featured} />
      </section>

      <section className="px-4 py-6 sm:px-8 xl:px-12 sm:py-16">
        <div className="mb-5 sm:mb-7 flex items-end justify-between gap-4 sm:gap-6">
          <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Up for rent this week</h2>
          <Link href="/explore" className="flex shrink-0 items-center gap-1 rounded-full border-2 border-ink px-5 py-2.5 text-sm font-semibold hover:bg-ink hover:text-board">
            See all {properties.length} <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:gap-y-8 md:grid-cols-2 xl:grid-cols-3">
          <div className="md:col-span-2">
            <PropertyCard property={lead} wide />
          </div>
          {rest.map((p) => (
            <PropertyCard key={p.slug} property={p} />
          ))}
        </div>
      </section>

      <NeighborhoodIndex
        items={neighborhoods.map((n) => ({ ...n, count: properties.filter((p) => p.neighborhood === n.name).length }))}
      />

      <section id="owners" className="scroll-mt-20 px-4 py-6 sm:px-8 xl:px-12 sm:py-16">
        <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Got a flat to let? See what it could earn.</h2>
        <p className="mt-3 mb-6 sm:mb-8 max-w-[52ch] text-base text-muted">
          Move the sliders to estimate yearly rental yield after running costs and empty months.{" "}
          <Link href="/list-your-home" className="font-semibold text-ink underline">
            List your home with us
          </Link>
          .
        </p>
        <YieldCalculator />
      </section>
    </>
  );
}
