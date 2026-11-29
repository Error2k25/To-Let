import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin } from "lucide-react";
import Link from "next/link";
import { homesIn, neighborhoods } from "@/lib/data";

const COLUMNS: [string, [string, string][]][] = [
  ["Renting", [["/explore", "Explore homes"], ["/how-it-works", "How it works"], ["/saved", "Saved homes"], ["/faq", "Renting FAQ"]]],
  ["Owners", [["/list-your-home", "List your home"], ["/list-your-home#calculator", "Yield calculator"], ["/how-it-works", "What we check"]]],
  ["Company", [["/about", "About Tolet"], ["/contact", "Contact"], ["/terms", "Terms of use"], ["/privacy", "Privacy policy"]]],
];

const linkClass = "text-board/70 transition-colors hover:text-board";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-lagoon text-board">
      {/* Call to action */}
      <div className="flex flex-col gap-4 sm:gap-6 border-b border-board/15 px-4 py-5 sm:py-10 sm:px-8 md:flex-row md:items-end md:justify-between xl:px-12">
        <h2 className="type-sign max-w-[22ch] text-[clamp(2rem,5vw,4rem)]">Looking for a home, or letting one?</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/explore" className="rounded-full bg-accent px-4 sm:px-6 py-3 font-bold text-ink hover:bg-board">
            Browse homes
          </Link>
          <Link href="/list-your-home" className="flex items-center gap-1.5 rounded-full border-2 border-board/70 px-4 sm:px-6 py-3 font-bold hover:border-board hover:bg-board hover:text-ink">
            List your home <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>

      {/* Brand + links */}
      <div className="grid grid-cols-1 gap-8 sm:gap-12 px-4 py-6 sm:py-12 sm:px-8 lg:grid-cols-[1.2fr_2fr] xl:px-12">
        <div>
          <Link href="/" aria-label="Tolet home" className="inline-block -rotate-3 rounded-[6px] border-[3px] border-board bg-board px-4 pt-2 pb-1.5 text-ink shadow-[5px_5px_0_rgb(0_0_0/0.25)] transition-transform hover:rotate-0">
            <span className="type-sign block text-3xl sm:text-4xl text-accent">To-let</span>
            <span className="font-bangla block text-sm" lang="bn">
              বাসা ভাড়া হবে
            </span>
          </Link>
          <p className="mt-4 sm:mt-6 max-w-[34ch] text-board/80">Rental homes across Dhaka, each one visited by us before it&rsquo;s listed.</p>
          <ul className="mt-4 sm:mt-6 space-y-2.5 text-sm">
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-accent" />
              {/* shortcut: placeholder inbox on the reserved .example domain; replace before launch. */}
              <a href="mailto:hello@tolet.example" className={linkClass}>
                hello@tolet.example
              </a>
            </li>
            <li className="flex items-center gap-3 text-board/70">
              <Clock className="size-4 shrink-0 text-accent" /> Saturday to Thursday, 10:00 to 19:00
            </li>
            <li className="flex items-center gap-3 text-board/70">
              <MapPin className="size-4 shrink-0 text-accent" /> Gulshan, Dhaka
            </li>
          </ul>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-4 sm:gap-x-6 gap-y-7 sm:gap-y-10 sm:grid-cols-4">
          {COLUMNS.map(([heading, links]) => (
            <div key={heading}>
              <h2 className="font-bold">{heading}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {links.map(([href, label]) => (
                  <li key={label}>
                    <Link href={href} className={linkClass}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="font-bold">Neighborhoods</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {neighborhoods.map((n) => (
                <li key={n.slug}>
                  <Link href={`/neighborhoods/${n.slug}`} className={`${linkClass} group flex items-baseline justify-between gap-3`}>
                    {n.name}
                    <span className="rounded-full bg-board/10 px-2 py-0.5 text-sm text-board/80 tabular-nums group-hover:bg-accent group-hover:text-ink">{homesIn(n.name).length}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 flex flex-col gap-4 border-t border-board/15 px-4 py-5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-12">
        <p className="text-board/60">© 2026 Tolet. Made in Dhaka.</p>
        <div className="flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2">
          <Link href="/terms" className={linkClass}>
            Terms
          </Link>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
          <Link href="/contact" className={linkClass}>
            Contact
          </Link>
          <a href="#" className="flex items-center gap-1.5 rounded-full border border-board/30 px-3 py-1.5 text-board/80 hover:border-board hover:text-board">
            <ArrowUp className="size-3.5" /> Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
