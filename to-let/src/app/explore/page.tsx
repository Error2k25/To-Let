import type { Metadata } from "next";
import { Suspense } from "react";
import { ExploreWorkspace } from "@/components/ExploreWorkspace";

export const metadata: Metadata = { title: "Explore homes" };

export default function ExplorePage() {
  return (
    <>
      <div className="px-4 pt-4 pb-2 sm:px-8 xl:px-12 sm:pt-8">
        <h1 className="type-sign text-[clamp(2rem,5vw,4rem)]">Homes for rent in Dhaka</h1>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:gap-y-8 px-4 pt-8 sm:pt-20 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 xl:px-12 2xl:grid-cols-4" aria-busy="true" aria-label="Loading homes">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i}>
                <div className="skeleton aspect-[4/3] rounded-[18px]" />
                <div className="skeleton mt-3 h-4 w-2/3 rounded-full" />
                <div className="skeleton mt-2 h-3 w-1/2 rounded-full" />
              </div>
            ))}
          </div>
        }
      >
        <ExploreWorkspace />
      </Suspense>
    </>
  );
}
