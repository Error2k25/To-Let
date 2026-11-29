/** Shared title block for content pages. */
export function PageHeader({ title, intro, children }: { title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className="px-4 pt-6 pb-6 sm:pb-8 sm:px-8 sm:pt-12 xl:px-12">
      <h1 className="type-sign max-w-[18ch] text-[clamp(2.2rem,6vw,5rem)]">{title}</h1>
      {intro && <p className="mt-3 max-w-[60ch] text-base leading-relaxed sm:mt-4 sm:text-lg text-muted">{intro}</p>}
      {children}
    </header>
  );
}
