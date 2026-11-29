import type { Metadata } from "next";
import { ListHomeForm } from "@/components/ListHomeForm";
import { PageHeader } from "@/components/PageHeader";
import { YieldCalculator } from "@/components/YieldCalculator";

export const metadata: Metadata = {
  title: "List your home",
  description: "Rent out your flat or house in Dhaka with Tolet. We visit, photograph and list it, then bring you tenants who have already toured.",
};

const steps = [
  ["Send us the basics", "Tell us where the home is, its size and the rent you have in mind. It takes two minutes."],
  ["We visit and photograph", "Someone from Tolet walks through the home, checks water, power and the generator, and takes the photos."],
  ["Your listing goes live", "You approve the listing before it's published."],
  ["Tenants tour, you choose", "We book tours, answer questions and send you the people who are serious."],
];

export default function ListYourHomePage() {
  return (
    <>
      <PageHeader title="Let your home with Tolet" intro="Owners in Gulshan, Dhanmondi, Baridhara and Uttara list with us because every tenant has already seen the home in person." />

      <section className="px-4 pb-6 sm:pb-12 sm:px-8 xl:px-12">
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

      <section className="grid grid-cols-1 gap-7 sm:gap-10 bg-surface px-4 py-6 sm:px-8 sm:py-16 lg:grid-cols-[1fr_1.4fr] xl:px-12">
        <div>
          <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">Tell us about the home</h2>
          <p className="mt-3 max-w-[44ch] text-muted">We&rsquo;ll call to arrange a visit. Nothing goes live until you&rsquo;ve approved the listing.</p>
        </div>
        <ListHomeForm />
      </section>

      <section id="calculator" className="scroll-mt-20 px-4 py-6 sm:px-8 sm:py-16 xl:px-12">
        <h2 className="type-sign text-[clamp(1.9rem,4vw,3.5rem)]">What could it earn?</h2>
        <p className="mt-3 mb-6 sm:mb-8 max-w-[52ch] text-muted">Move the sliders to estimate yearly rental yield after running costs and empty months.</p>
        <YieldCalculator />
      </section>
    </>
  );
}
