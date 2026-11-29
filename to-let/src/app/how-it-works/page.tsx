import { Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Sign } from "@/components/Sign";

export const metadata: Metadata = {
  title: "How it works",
  description: "How renting with Tolet works: browse homes we've visited, book a tour, and move in knowing what you're paying for.",
};

const steps = [
  ["Browse and save", "Every home on Tolet has been visited in person. Save the ones you like and compare them side by side."],
  ["Book a tour", "Pick a day and a time slot on the home's page. You'll get a confirmation straight away."],
  ["Tour with a Tolet host", "We meet you at the gate and walk through with you, so you can ask about bills, rules and the building."],
  ["Agree and move in", "Once you and the owner agree, sign the tenancy agreement and pay the advance and deposit to the owner."],
];

const checks = [
  "Water pressure on every floor and a working pump",
  "Gas line, or whether cooking needs cylinders",
  "Generator or IPS backup, and what it covers",
  "Lift, stairs and parking access",
  "Natural light in the afternoon",
  "Mobile signal and internet providers in the building",
  "Damp, leaks and the state of the bathrooms",
];

const costs = [
  ["Advance", "Usually one to three months' rent, paid before you move in and adjusted against later rent."],
  ["Security deposit", "Often one month's rent, returned when you leave if the home is in good condition."],
  ["Service charge", "Covers lifts, guards, cleaning and generator fuel in apartment buildings. Ask whether it's included in the rent."],
  ["Utilities", "Electricity is usually prepaid or metered per flat. Gas, water and internet vary by building."],
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHeader title="Renting, without the guesswork" intro="Tolet is for people who'd rather see a home properly once than chase ten To-Let signs. Here's what happens from first click to move-in." />

      <section className="px-4 pb-6 sm:pb-14 sm:px-8 xl:px-12">
        <ol className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {steps.map(([title, body], i) => (
            <li key={title} className="border-t-2 border-ink pt-4">
              <span className="type-sign text-4xl sm:text-5xl text-accent">{i + 1}</span>
              <h2 className="mt-2 text-base sm:text-lg font-bold">{title}</h2>
              <p className="mt-1 text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid grid-cols-1 gap-7 sm:gap-10 bg-lagoon px-4 py-6 sm:py-14 text-board sm:px-8 lg:grid-cols-[1fr_1.2fr] xl:px-12">
        <div>
          <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">What we check on every visit</h2>
          <p className="mt-3 max-w-[44ch] text-board/75">Before a home is listed, someone from Tolet walks through it. These are the things photos never tell you.</p>
        </div>
        <ul>
          {checks.map((c) => (
            <li key={c} className="flex items-center gap-3 border-b border-board/20 py-3 text-base sm:text-lg last:border-0">
              <Check className="size-5 shrink-0 text-accent" /> {c}
            </li>
          ))}
        </ul>
      </section>

      <section className="px-4 py-6 sm:py-14 sm:px-8 xl:px-12">
        <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">What you&rsquo;ll pay, and when</h2>
        <p className="mt-3 max-w-[60ch] text-muted">Every owner sets their own terms, and each listing says what they ask for. These are the usual costs when renting in Dhaka.</p>
        <dl className="mt-6 sm:mt-8 grid grid-cols-1 gap-x-7 sm:gap-x-10 gap-y-4 sm:gap-y-6 md:grid-cols-2">
          {costs.map(([k, v]) => (
            <div key={k} className="border-t border-line pt-4">
              <dt className="text-base sm:text-lg font-bold">{k}</dt>
              <dd className="mt-1 max-w-[52ch] text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col items-start gap-4 sm:gap-6 px-4 pb-7 sm:pb-16 sm:px-8 md:flex-row md:items-center md:justify-between xl:px-12">
        <Sign className="-rotate-2">
          <p className="type-sign text-3xl sm:text-4xl">Ready to look?</p>
        </Sign>
        <div className="flex flex-wrap gap-3">
          <Link href="/explore" className="rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-ink hover:text-board">
            Browse homes
          </Link>
          <Link href="/faq" className="rounded-full border-2 border-ink px-4 sm:px-6 py-3 font-bold hover:bg-ink hover:text-board">
            Read the FAQ
          </Link>
        </div>
      </section>
    </>
  );
}
