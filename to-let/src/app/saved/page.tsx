import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SavedCompare } from "@/components/SavedCompare";

export const metadata: Metadata = {
  title: "Saved Residences | Tolet Atelier",
  description: "Compare your curated residence wishlist side by side.",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <PageHeader
        eyebrow="YOUR PRIVATE WISHLIST"
        title="Compare your saved residences."
        intro="Every residence you have bookmarked, presented in an architectural comparison matrix. Your curated dossier is preserved locally on this device."
      />
      <SavedCompare />
    </div>
  );
}
