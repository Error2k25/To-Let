import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

// shortcut: plain-language starting draft describing the current device-only demo; update when a backend stores data.
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="14 November 2026"
      intro="This page explains what information Tolet keeps, where it's stored and how you can remove it."
      sections={[
        ["What we keep", ["Your saved homes, booked tours, yield calculator settings, and any listing requests or messages you send through the forms."]],
        ["Where it's stored", ["Right now, all of it stays in your browser's local storage on this device. It isn't sent to Tolet's servers, and other people can't see it."]],
        ["How we use it", ["Only to show you your saved homes and tours, and to remember the forms you've sent. We don't sell or share it, and we don't use advertising trackers."]],
        ["How to delete it", ["Remove saved homes from your list at any time. To delete everything, clear this site's data in your browser settings."]],
        ["If this changes", ["If we start storing information on our servers, for example to let owners receive tour requests, we'll update this page before that happens and explain what's stored and for how long."]],
        ["Contact", ["Questions about privacy? Use the contact page and choose \"Something else\"."]],
      ]}
    />
  );
}
