import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "FAQ", description: "Answers about renting and listing homes in Dhaka with Tolet: tours, advance, deposits, bills and more." };

const groups: [string, [string, string][]][] = [
  [
    "Renting",
    [
      ["How much advance and deposit will I pay?", "It depends on the owner, and each listing says what they ask for. In Dhaka, one to three months' advance plus a one-month deposit is common. The advance is adjusted against later rent; the deposit comes back when you leave."],
      ["Is the service charge included in the rent?", "Sometimes. Apartment buildings charge for lifts, guards, cleaning and generator fuel. We note on each listing whether it's included, and you can ask during the tour."],
      ["Are homes open to bachelors, or families only?", "Owners decide. If a home has a rule about who can rent it, we mention it before you book a tour so you don't waste a trip."],
      ["How much notice do I need to give before moving out?", "Usually one to two months, as written in your tenancy agreement. Read that clause before you sign."],
    ],
  ],
  [
    "Tours",
    [
      ["Does booking a tour cost anything?", "No. Tours are free. A Tolet host meets you at the home at the time you chose."],
      ["Can I change or cancel my tour?", "Yes. Open the home's page and choose Change tour, or send us a message. Your booked tours also appear under your list in the header."],
      ["Can I bring someone with me?", "Of course. Family members or a friend are welcome on any tour."],
    ],
  ],
  [
    "Listing a home",
    [
      ["Which areas do you cover?", "Gulshan, Dhanmondi, Baridhara and Uttara today. If your home is elsewhere in Dhaka, send it anyway and we'll tell you when we expand."],
      ["Do you take the photos?", "Yes. We visit, check the home and take the photos ourselves, so every listing looks consistent and honest."],
      ["Do I approve the listing before it goes live?", "Always. Nothing is published until you've seen and approved the description, photos and rent."],
    ],
  ],
];

export default function FaqPage() {
  return (
    <>
      <PageHeader title="Questions, answered" intro="The things people ask us most about renting and listing homes in Dhaka." />
      <div className="space-y-8 sm:space-y-12 px-4 pb-6 sm:pb-12 sm:px-8 xl:px-12">
        {groups.map(([title, items]) => (
          <section key={title} className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2.5fr]">
            <h2 className="type-sign text-3xl sm:text-4xl">{title}</h2>
            <Faq items={items} />
          </section>
        ))}
      </div>
      <p className="px-4 pb-7 sm:pb-16 text-base sm:text-lg sm:px-8 xl:px-12">
        Still stuck?{" "}
        <Link href="/contact" className="font-semibold underline">
          Send us a message
        </Link>
        .
      </p>
    </>
  );
}
