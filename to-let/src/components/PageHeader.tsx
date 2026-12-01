/** Shared architectural title block for editorial content pages. */
export function PageHeader({
  title,
  intro,
  eyebrow,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  eyebrow?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className="px-4 pt-8 pb-6 sm:pb-10 sm:px-8 sm:pt-14 xl:px-12">
      <div className="max-w-3xl">
        {eyebrow && (
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            {eyebrow}
          </span>
        )}
        <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-normal text-[#191C19] tracking-tight">
          {title}
        </h1>
        {intro && (
          <p className="mt-3.5 max-w-[62ch] text-xs sm:text-sm md:text-base leading-relaxed text-[#586058] font-normal">
            {intro}
          </p>
        )}
        {children}
      </div>
    </header>
  );
}
