import { Suspense } from "react";
import { PaymentsClient } from "./PaymentsClient";

export default function PaymentsPage() {
  return (
    <Suspense fallback={
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl border border-[#E6E1D8] bg-white animate-pulse" />
        ))}
      </div>
    }>
      <PaymentsClient />
    </Suspense>
  );
}
