/** The hand-painted Dhaka "TO-LET" board — the brand's one signature element. */
export function Sign({ children, hung = false, className = "" }: { children: React.ReactNode; hung?: boolean; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      {hung && (
        <svg className="absolute -top-14 left-1/2 h-14 w-[70%] -translate-x-1/2 text-ink" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
          <path d="M2 40 L50 2 L98 40" fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
          <circle cx="50" cy="3" r="2.5" fill="currentColor" />
        </svg>
      )}
      <div className="rounded-[6px] border-[3px] border-ink bg-board px-3 py-2 text-accent shadow-[4px_4px_0_var(--ink)] sm:px-4 sm:py-3 sm:shadow-[6px_6px_0_var(--ink)]">{children}</div>
    </div>
  );
}
