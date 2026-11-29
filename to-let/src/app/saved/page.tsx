import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { SavedCompare } from "@/components/SavedCompare";

export const metadata: Metadata = { title: "Saved homes", robots: { index: false } };

export default function SavedPage() {
  return (
    <>
      <PageHeader title="Compare your saved homes" intro="Everything you've hearted, side by side. Your list is kept on this device." />
      <SavedCompare />
    </>
  );
}
