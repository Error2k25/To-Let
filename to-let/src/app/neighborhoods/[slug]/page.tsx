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
  return n ? { title: `Renting in ${n.name}`, description: n.intro } : {};
}

export default async function NeighborhoodPage({ params }: PageProps<"/neighborhoods/[slug]">) {
  const n = getNeighborhood((await params).slug);
  if (!n) notFound();
  const homes = homesIn(n.name);
  const rents = homes.map((h) => h.rent);
  const others = neighborhoods.filter((x) => x.slug !== n.slug);

  return (
    <article className="px-4 pt-5 pb-7 sm:pb-16 sm:px-8 xl:px-12">
      <Link href="/neighborhoods" className="inline-flex items-center gap-2 font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All neighborhoods
      </Link>

      <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-[22px] bg-surface sm:aspect-[21/9]">
        <Image src={n.image} alt={n.name} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 text-board sm:inset-x-8 sm:bottom-8">
          <h1 className="type-sign text-[clamp(2.7rem,9vw,7.5rem)]">{n.name}</h1>
          <p className="mt-2 max-w-[40ch] text-base sm:text-lg text-board/85">{n.tagline}</p>
        </div>
      </div>

      <dl className="mt-6 sm:mt-8 grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-4">
        {[
          ["Homes available", String(homes.length)],
          ["Rent from", rents.length ? bdt(Math.min(...rents)) : "None listed"],
          ["Rent up to", rents.length ? bdt(Math.max(...rents)) : "None listed"],
          ["Map", `${n.lat.toFixed(3)}° N, ${n.lng.toFixed(3)}° E`],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-sm text-muted">{k}</dt>
            <dd className="mt-1 text-base sm:text-lg font-bold">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 sm:mt-10 grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="max-w-[62ch] text-lg sm:text-xl leading-relaxed font-medium">{n.intro}</p>
          <h2 className="mt-6 sm:mt-8 text-base sm:text-lg font-bold">Getting around</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted">{n.gettingAround}</p>
          <h2 className="mt-4 sm:mt-6 text-base sm:text-lg font-bold">Day to day</h2>
          <p className="mt-2 max-w-[62ch] leading-relaxed text-muted">{n.dailyLife}</p>
        </div>
        <aside className="h-fit rounded-[22px] bg-board p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-bold">A good fit if you want</h2>
          <ul className="mt-3">
            {n.goodFor.map((g) => (
              <li key={g} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <Check className="size-5 shrink-0 text-lagoon" /> {g}
              </li>
            ))}
          </ul>
          <Link href={`/explore?q=${encodeURIComponent(n.name)}`} className="mt-5 flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 font-bold text-ink hover:bg-ink hover:text-board">
            <MapIcon className="size-4" /> See {n.name} homes on the map
          </Link>
        </aside>
      </div>

      <section className="mt-6 sm:mt-14">
        <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">For rent in {n.name}</h2>
        {homes.length ? (
          <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-x-5 gap-y-4 sm:gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {homes.map((p) => (
              <PropertyCard key={p.slug} property={p} />
            ))}
          </div>
        ) : (
          <p className="mt-4 text-muted">No homes are listed here right now. Check back soon, or browse nearby areas below.</p>
        )}
      </section>

      <section className="mt-6 sm:mt-14">
        <h2 className="text-base sm:text-lg font-bold">Other neighborhoods</h2>
        <ul className="mt-3 flex flex-wrap gap-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/neighborhoods/${o.slug}`} className="flex items-center gap-1.5 rounded-full border-2 border-ink px-4 py-2 font-semibold hover:bg-ink hover:text-board">
                {o.name} <ArrowUpRight className="size-4" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
