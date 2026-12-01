/** Architectural seal / plaque honoring the Dhaka rental tradition with high-end editorial craft. */
export function Sign({ children, hung = false, className = "" }: { children: React.ReactNode; hung?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {hung && (
        <svg className="absolute -top-12 left-1/2 h-12 w-[65%] -translate-x-1/2 text-[#191C19]/60" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
          <path d="M4 40 L50 4 L96 40" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <circle cx="50" cy="4" r="2" fill="#191C19" />
        </svg>
      )}
      <div className="rounded-xl border border-[#E6E1D8] bg-white/95 backdrop-blur-md px-4 py-3 sm:px-5 sm:py-4 shadow-[0_12px_32px_rgba(25,28,25,0.08)] transition-shadow duration-300 hover:shadow-[0_16px_40px_rgba(25,28,25,0.12)]">
        {children}
      </div>
    </div>
  );
}
