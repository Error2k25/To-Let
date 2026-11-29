import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = { title: "Contact", description: "Questions about renting or listing a home in Dhaka? Send Tolet a message." };

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Talk to us" intro="Questions about a home, a tour you've booked, or listing your own place? Send a message and a person will reply." />
      <div className="grid grid-cols-1 gap-7 sm:gap-10 px-4 pb-7 sm:pb-16 sm:px-8 lg:grid-cols-[1.5fr_1fr] xl:px-12">
        <ContactForm />
        <aside className="space-y-4 sm:space-y-6">
          <div>
            <h2 className="font-bold">Email</h2>
            {/* shortcut: placeholder address on the reserved .example domain; replace with the real inbox before launch. */}
            <a href="mailto:hello@tolet.example" className="text-base sm:text-lg underline">
              hello@tolet.example
            </a>
          </div>
          <div>
            <h2 className="font-bold">Hours</h2>
            <p className="text-muted">Saturday to Thursday, 10:00 to 19:00</p>
          </div>
          <div>
            <h2 className="font-bold">Office</h2>
            <p className="text-muted">Gulshan, Dhaka. Visits by appointment.</p>
          </div>
          <div className="border-t border-line pt-4 sm:pt-6">
            <p className="text-muted">
              Quick answers to common questions are in the{" "}
              <Link href="/faq" className="font-semibold text-ink underline">
                FAQ
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
