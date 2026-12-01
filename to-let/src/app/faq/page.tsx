import type { Metadata } from "next";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Advisory Archive & FAQ | Tolet Atelier",
  description: "Comprehensive answers regarding vetted residential leasing, advance rental practices, security deposits, and building service charges in Dhaka.",
};

const groups: [string, [string, string][]][] = [
  [
    "Tenancy & Financials",
    [
      ["How much advance rental and security deposit will I provide?", "Terms depend on the property owner's covenant, transparently noted on each residence page. In Dhaka prime districts, one to three months' advance rental plus a one-month security deposit is standard. Advance is adjusted chronologically against future rent; deposit is held in escrow and returned upon move-out."],
      ["Is the building service charge included in the stated rent?", "Certain residences include it; others itemize it separately. Service charges fund continuous generator diesel, 24/7 security concierge, elevator servicing, and communal janitorial care. The exact terms are clearly published on the dossier."],
      ["Are residences open to bachelors, diplomats, or families?", "Property owners state tenant profile preferences. If a residence accommodates only families, diplomatic personnel, or executive professionals, we state this upfront so viewings are strictly qualified."],
      ["What notice period governs termination of tenancy?", "Typically 60 days of written notice, formalized in the bilingual Atelier Tenancy Agreement before move-in."],
    ],
  ],
  [
    "Private Viewings",
    [
      ["Does scheduling a private viewing incur any fee?", "Zero fee. Private hosted viewings are complimentary. An Atelier residential advisor meets you personally at the entrance gate at your appointed hour."],
      ["Can I reschedule or cancel a booked viewing?", "Yes. Navigate to the residence page to adjust your time slot, or reach our concierge directly. Your scheduled viewings are also accessible from your private dossier in the navigation bar."],
      ["May I bring an interior architect or companion?", "Absolutely. Family members, colleagues, or design consultants are warmly encouraged to accompany your walkthrough."],
    ],
  ],
  [
    "Owner Portfolio Representation",
    [
      ["Which Dhaka enclaves does the Atelier represent?", "Gulshan 1 & 2, Dhanmondi, Baridhara Diplomatic Zone, Banani, and Uttara Sectors 3–14. If your property is situated outside these zones, submit an inquiry and our expansion desk will evaluate."],
      ["Who handles architectural photography and inspection?", "Our internal team conducts the comprehensive spatial survey, inspecting MEP systems and capturing high-fidelity architectural photographs at zero upfront cost to the owner."],
      ["Do owners retain final approval over public listing?", "Unconditionally. No residence is published or presented to candidates until the owner has reviewed and authorized all imagery, specifications, and financial terms."],
    ],
  ],
];

export default function FaqPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="RESIDENTIAL ADVISORY ARCHIVE"
        title="Questions, answered with precision."
        intro="The principles and protocols guiding residential leasing, building audits, and tenancy stewardship across Dhaka's premier neighborhoods."
      />

      <div className="space-y-12 sm:space-y-16 px-4 pb-12 sm:pb-16 sm:px-8 xl:px-12">
        {groups.map(([title, items]) => (
          <section key={title} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_2.4fr] items-start">
            <div>
              <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
                INQUIRY TOPIC
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-normal text-[#191C19] tracking-tight">
                {title}
              </h2>
            </div>
            <Faq items={items} />
          </section>
        ))}
      </div>

      <div className="border-t border-[#E6E1D8] px-4 py-10 sm:py-16 sm:px-8 xl:px-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-2xs">
          <div>
            <h3 className="font-display text-lg sm:text-xl font-normal text-[#191C19]">
              Require specific assistance or tailored advice?
            </h3>
            <p className="text-xs sm:text-sm text-[#586058] mt-1">
              Our residential concierge desk is available to assist you directly.
            </p>
          </div>
          <Link
            href="/contact"
            className="rounded-full bg-[#191C19] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs shrink-0"
          >
            Inquire with Concierge
          </Link>
        </div>
      </div>
    </div>
  );
}
