/** Remounts on every navigation, so each page eases in. CSS-only: content never waits on JS to appear. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
