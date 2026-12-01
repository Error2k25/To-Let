/** Architectural layout for regulatory, terms and privacy covenants. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: [string, string[]][];
}) {
  return (
    <div className="bg-[#FAF8F5] min-h-screen">
      <article className="px-4 pt-8 pb-12 sm:pb-20 sm:px-8 sm:pt-14 xl:px-12">
        <header className="max-w-3xl mb-10 sm:mb-14">
          <span className="text-[10px] font-semibold tracking-[0.24em] uppercase text-[#889088] block mb-2">
            LEGAL & REGULATORY COVENANTS
          </span>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal text-[#191C19] tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-xs font-mono text-[#889088]">
            Effective ratification date: {updated}
          </p>
          <p className="mt-4 sm:mt-6 max-w-[65ch] text-xs sm:text-sm md:text-base leading-relaxed text-[#586058] font-normal">
            {intro}
          </p>
        </header>

        <div className="max-w-3xl space-y-8 sm:space-y-10">
          {sections.map(([heading, paras], i) => (
            <section
              key={heading}
              className="border-t border-[#E6E1D8] pt-6 sm:pt-8"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#4E6051] font-semibold">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-lg sm:text-xl font-normal text-[#191C19]">
                  {heading}
                </h2>
              </div>
              <div className="mt-3 space-y-3 pl-7">
                {paras.map((p) => (
                  <p
                    key={p}
                    className="text-xs sm:text-sm leading-relaxed text-[#586058]"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </article>
    </div>
  );
}
