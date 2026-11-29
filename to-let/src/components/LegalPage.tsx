/** Layout for terms and privacy: readable measure, numbered sections (they are cited by number). */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: [string, string[]][] }) {
  return (
    <article className="px-4 pt-6 pb-7 sm:pb-16 sm:px-8 sm:pt-12 xl:px-12">
      <h1 className="type-sign text-[clamp(2.2rem,6vw,5rem)]">{title}</h1>
      <p className="mt-3 text-sm text-muted">Last updated {updated}</p>
      <p className="mt-4 sm:mt-6 max-w-[68ch] text-base sm:text-lg leading-relaxed">{intro}</p>
      <ol className="mt-5 sm:mt-10 max-w-[68ch] space-y-6 sm:space-y-8">
        {sections.map(([heading, paras], i) => (
          <li key={heading}>
            <h2 className="text-lg sm:text-xl font-bold">
              {i + 1}. {heading}
            </h2>
            {paras.map((p) => (
              <p key={p} className="mt-2 leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </li>
        ))}
      </ol>
    </article>
  );
}
