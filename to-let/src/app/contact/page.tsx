import { Clock, Mail, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Contact Concierge | Tolet Atelier",
  description: "Connect with Tolet Atelier's residential advisory desk regarding viewings, tenancy onboarding, or property curation in Dhaka.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="ATELIER CONCIERGE & ADVISORY"
        title="Direct communication."
        intro="Whether you seek to schedule a private walkthrough, inquire regarding a specific residence, or present a premier property for our portfolio."
      />

      <div className="grid grid-cols-1 gap-10 px-4 pb-12 sm:pb-20 sm:px-8 lg:grid-cols-[1.5fr_1fr] xl:px-12 items-start">
        <ContactForm />

        <aside className="space-y-6 rounded-2xl sm:rounded-3xl border border-[#E6E1D8] bg-white p-6 sm:p-8 shadow-xs">
          <div>
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
              CONCIERGE DESK
            </span>
            <div className="flex items-center gap-2.5 text-[#191C19] mt-2">
              <Mail className="size-4 text-[#4E6051]" />
              <a
                href="mailto:concierge@tolet.example"
                className="font-medium text-xs sm:text-sm hover:underline underline-offset-4"
              >
                concierge@tolet.example
              </a>
            </div>
          </div>

          <div className="border-t border-[#E6E1D8] pt-5">
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
              CONSULTATION HOURS
            </span>
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#586058] mt-2">
              <Clock className="size-4 text-[#4E6051] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#191C19]">Saturday to Thursday</p>
                <p className="text-xs text-[#889088] mt-0.5">10:00 — 19:00 Bangladesh Standard Time</p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E6E1D8] pt-5">
            <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
              RESIDENTIAL STUDIO
            </span>
            <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#586058] mt-2">
              <MapPin className="size-4 text-[#4E6051] shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#191C19]">Gulshan Enclave, Dhaka</p>
                <p className="text-xs text-[#889088] mt-0.5">In-person consultations hosted strictly by advance appointment.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-[#E6E1D8] pt-5">
            <p className="text-xs text-[#586058] leading-relaxed">
              Seeking answers to common leasing or verification inquiries? Review our{" "}
              <Link href="/faq" className="font-semibold text-[#191C19] underline underline-offset-2">
                Frequently Addressed Inquiries
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
