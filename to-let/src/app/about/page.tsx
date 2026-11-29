import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Sign } from "@/components/Sign";
import { properties } from "@/lib/data";

export const metadata: Metadata = {
  title: "About",
  description: "Tolet is a small Dhaka rental service that visits every home before it's listed.",
};

const principles = [
  ["We go there first", "No listing goes live until someone from Tolet has walked through the home, tested the taps and checked the generator."],
  ["Real photos, real rent", "The photos are of the home you'll tour, and the rent shown is what the owner is asking."],
  ["Fewer, better homes", "We'd rather list nine homes we can vouch for than nine hundred we've never seen."],
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="We started with the sign" intro="Anyone who has hunted for a flat in Dhaka knows the hand-painted To-Let board on the gate, the phone number, and the hope that the inside matches the outside. Tolet keeps the board and fixes the rest." />

      <section className="grid grid-cols-1 items-center gap-7 sm:gap-10 px-4 pb-6 sm:pb-14 sm:px-8 lg:grid-cols-2 xl:px-12">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-surface">
          <Image src={properties[4].images[1]} alt="Inside a home listed on Tolet" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <Sign className="absolute bottom-3 left-3 w-max -rotate-3 sm:bottom-5 sm:left-5">
            <p className="type-sign text-3xl sm:text-4xl">To-let</p>
            <p className="font-bangla text-ink" lang="bn">
              বাসা ভাড়া হবে
            </p>
          </Sign>
        </div>
        <div className="space-y-4 text-base sm:text-lg leading-relaxed">
          <p>Renting in Dhaka usually means calling numbers from signs, visiting flats that look nothing like their description, and finding out about the service charge after you&rsquo;ve paid the advance.</p>
          <p>Tolet does the first visit for you. We check the things that matter day to day, write them down plainly, and only then put the home online. When you book a tour, a Tolet host meets you there.</p>
          <p className="text-muted">We work in four neighborhoods today: Gulshan, Dhanmondi, Baridhara and Uttara.</p>
        </div>
      </section>

      <section className="bg-surface px-4 py-6 sm:py-14 sm:px-8 xl:px-12">
        <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">What we hold ourselves to</h2>
        <dl className="mt-6 sm:mt-8 grid grid-cols-1 gap-x-7 sm:gap-x-10 gap-y-4 sm:gap-y-6 lg:grid-cols-3">
          {principles.map(([k, v]) => (
            <div key={k} className="border-t-2 border-ink pt-4">
              <dt className="text-lg sm:text-xl font-bold">{k}</dt>
              <dd className="mt-2 text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-wrap gap-3 px-4 py-6 sm:py-14 sm:px-8 xl:px-12">
        <Link href="/explore" className="rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
          Browse homes
        </Link>
        <Link href="/contact" className="rounded-full border-2 border-ink px-4 sm:px-6 py-3 font-bold hover:bg-ink hover:text-board">
          Get in touch
        </Link>
      </section>
    </>
  );
}
