import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Terms of use" };

// shortcut: plain-language starting draft; have a Bangladeshi lawyer review before launch.
export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of use"
      updated="14 November 2026"
      intro="These terms explain what Tolet does, what it doesn't do, and what we expect from people who use the site. By using Tolet you agree to them."
      sections={[
        ["What Tolet is", ["Tolet lists homes for rent in Dhaka and arranges tours. We are not a party to any tenancy agreement: the agreement is between you and the owner."]],
        ["Listings", ["We visit every home before listing it and describe it as accurately as we can. Rent, availability and terms are set by the owner and can change. Always confirm the details with the owner before paying anything."]],
        ["Tours", ["Tours are free. Please arrive on time and treat the home and its occupants with respect. We may cancel a tour if the home becomes unavailable, and we'll tell you as soon as we know."]],
        ["Payments", ["Tolet never asks renters to pay advance, deposit or rent through the site. Pay the owner directly and get a written receipt. If anyone asks you to send money to Tolet for a home, contact us before paying."]],
        ["Owners", ["If you list a home, you confirm that you own it or are authorised to let it, and that the information you give us is true. You approve the listing before it goes live and can ask us to remove it at any time."]],
        ["Acceptable use", ["Don't copy listings or photos for use elsewhere, scrape the site, or use it to send spam or harass anyone."]],
        ["Liability", ["We take care over every listing, but we can't guarantee that a home will stay as described after our visit. To the extent the law allows, Tolet isn't liable for losses arising from agreements between renters and owners."]],
        ["Changes", ["We may update these terms. The date at the top shows when they last changed."]],
      ]}
    />
  );
}
