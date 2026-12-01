import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreWorkspace } from "@/components/ExploreWorkspace";

export const metadata: Metadata = {
  title: "Explore Curated Residences | Tolet Atelier",
  description: "Browse vetted apartments, penthouses, and private estates in Dhaka's premier neighborhoods.",
};

export default function ExplorePage() {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <div className="px-4 pt-6 pb-2 sm:px-8 xl:px-12 sm:pt-10">
        <div className="max-w-2xl">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-1">
            DHAKA RESIDENTIAL PORTFOLIO
          </span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19] tracking-tight">
            Explore residences.
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#586058]">
            Browse our hand-surveyed collection of contemporary residences, penthouses, and family homes.
          </p>
        </div>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-6 sm:gap-8 px-4 pt-8 sm:pt-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 xl:px-12 2xl:grid-cols-4" aria-busy="true" aria-label="Loading residences">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="rounded-2xl border border-[#E6E1D8] bg-white p-3 space-y-3">
                <div className="skeleton aspect-[4/3] rounded-xl" />
                <div className="skeleton h-4 w-2/3 rounded-full" />
                <div className="skeleton h-3 w-1/2 rounded-full" />
              </div>
            ))}
          </div>
        }
      >
        <ExploreWorkspace />
      </Suspense>
    </div>
  );
}
