import { ArrowLeft, Check } from "lucide-react";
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
  return p ? { title: `${p.title}, ${p.neighborhood}`, description: p.summary } : {};
}

export default async function HomePage({ params }: PageProps<"/homes/[slug]">) {
  const p = getProperty((await params).slug);
  if (!p) notFound();
  const nearby = properties.filter((x) => x.slug !== p.slug && (x.neighborhood === p.neighborhood || x.category === p.category)).slice(0, 3);
  const available = new Date(p.available).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  return (
    <article className="px-4 pt-5 pb-7 sm:pb-16 sm:px-8 xl:px-12">
      <Link href="/explore" className="inline-flex items-center gap-2 font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> All homes
      </Link>

      <header className="mt-4 mb-5 flex items-end justify-between gap-4 sm:gap-6">
        <div>
          <h1 className="type-sign text-[clamp(2rem,5vw,4.5rem)]">{p.title}</h1>
          <p className="mt-2 text-base text-muted">
            <span className="capitalize">{p.category}</span> in {p.neighborhood}
          </p>
        </div>
        <SaveButton slug={p.slug} className="shrink-0 border-2 border-ink" />
      </header>

      <PropertyGallery images={p.images} title={p.title} />

      <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-7 sm:gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <dl className="grid grid-cols-2 gap-4 sm:gap-6 sm:grid-cols-4">
            {[
              ["Bedrooms", p.beds],
              ["Bathrooms", p.baths],
              ["Floor area", `${p.sqft.toLocaleString()} sq ft`],
              ["Available", available],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-muted">{k}</dt>
                <dd className="mt-1 text-base sm:text-lg font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 sm:mt-8 max-w-[58ch] text-lg sm:text-xl leading-snug font-medium">{p.summary}</p>
          <h2 className="mt-6 sm:mt-8 text-base sm:text-lg font-bold">What comes with it</h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-6 sm:gap-x-8 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f} className="flex items-center gap-3 border-b border-line py-2.5">
                <Check className="size-5 text-lagoon" /> {f}
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit pt-6 sm:pt-14 lg:sticky lg:top-24">
          <Sign hung className="-rotate-2">
            <p className="type-sign text-4xl sm:text-5xl">To-let</p>
            <p className="font-bangla text-base sm:text-lg text-ink" lang="bn">
              বাসা ভাড়া হবে
            </p>
            <p className="mt-3 border-t-2 border-ink pt-3 text-xl sm:text-2xl font-bold text-ink">
              {bdt(p.rent)}
              <span className="text-base font-medium text-muted"> a month</span>
            </p>
          </Sign>
          <div className="mt-4 sm:mt-6">
            <TourModal slug={p.slug} title={p.title} />
          </div>
          <p className="mt-5 text-sm text-muted">Landlords in this area usually ask for two months&rsquo; advance and one month&rsquo;s deposit.</p>
        </aside>
      </div>

      {nearby.length > 0 && (
        <section className="mt-7 sm:mt-16">
          <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Similar homes</h2>
          <div className="mt-4 sm:mt-6 grid grid-cols-1 gap-x-5 gap-y-4 sm:gap-y-8 sm:grid-cols-2 xl:grid-cols-3">
            {nearby.map((x) => (
              <PropertyCard key={x.slug} property={x} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
