import type { Metadata } from "next";
import { Sign } from "@/components/Sign";

export const metadata: Metadata = { title: "Back soon", robots: { index: false } };

export default function MaintenancePage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-start justify-center gap-4 sm:gap-6 px-4 py-7 sm:py-16 sm:px-8 xl:px-12">
      <Sign hung className="-rotate-2">
        <p className="type-sign text-[clamp(2.5rem,9vw,6rem)]">Back soon</p>
        <p className="font-bangla text-base sm:text-lg text-ink" lang="bn">
          শীঘ্রই ফিরছি
        </p>
      </Sign>
      <h1 className="text-xl sm:text-2xl font-bold">We&rsquo;re repainting the sign.</h1>
      <p className="max-w-[50ch] text-muted">Tolet is down for planned maintenance. Your saved homes and booked tours are safe on your device. Please check back in a little while.</p>
    </div>
  );
}
