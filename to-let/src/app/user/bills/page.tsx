import { Suspense } from "react";
import { BillsClient } from "./BillsClient";

export default function BillsPage() {
  return (
    <Suspense fallback={
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
        ))}
      </div>
    }>
      <BillsClient />
    </Suspense>
  );
}
