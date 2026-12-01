import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { homesIn, neighborhoods } from "@/lib/data";

const COLUMNS: [string, [string, string][]][] = [
  [
    "Renting",
    [
      ["/explore", "Explore Residences"],
      ["/how-it-works", "Our Curation Standards"],
      ["/saved", "Saved Residences"],
      ["/faq", "Tenant FAQ"],
    ],
  ],
  [
    "Owners",
    [
      ["/list-your-home", "List a Property"],
      ["/list-your-home#calculator", "Yield Calculator"],
      ["/how-it-works", "Verification Protocol"],
    ],
  ],
  [
    "Studio",
    [
      ["/about", "About Tolet Atelier"],
      ["/contact", "Contact Concierge"],
      ["/terms", "Terms of Service"],
      ["/privacy", "Privacy Policy"],
    ],
  ],
];

const linkClass = "text-[#889088] transition-colors hover:text-[#FAF8F5]";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#191C19] text-[#FAF8F5]">
      {/* Editorial inquiry banner matching Idea 1 */}
      <div className="border-b border-white/10 px-4 py-12 sm:px-8 sm:py-16 xl:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="text-[10px] font-semibold tracking-[0.25em] uppercase text-[#889088] block mb-3">
              CURATED LIVING IN DHAKA
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[#FAF8F5] leading-[1.15]">
              Let’s find your next <span className="italic text-[#DCD6CA]">exceptional</span> space.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#889088] max-w-xl">
              Whether you are looking for an architectural residence or seeking discerning tenants for your property, our team is at your service.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-6 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#191C19] transition-all duration-300 hover:bg-[#EBE5DC]"
            >
              Explore Homes <ArrowUpRight className="size-4" />
            </Link>
            <Link
              href="/list-your-home"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-xs font-semibold tracking-[0.14em] uppercase text-[#FAF8F5] transition-all duration-300 hover:border-white hover:bg-white/10"
            >
              List a Property
            </Link>
          </div>
        </div>
      </div>

      {/* Brand & navigation columns */}
      <div className="grid grid-cols-1 gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.3fr_2fr] xl:px-12">
        <div>
          <Link href="/" aria-label="Tolet Atelier home" className="inline-flex items-center gap-3">
            <div className="grid size-9.5 place-items-center rounded-lg border border-white/20 bg-white/5">
              <svg viewBox="0 0 24 24" className="size-5 text-[#FAF8F5]" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="font-display text-xl font-bold tracking-tight text-[#FAF8F5]">TOLET</span>
              <span className="text-[9px] font-semibold tracking-[0.25em] uppercase text-[#889088]">ATELIER</span>
            </div>
          </Link>

          <p className="mt-5 max-w-sm text-sm text-[#889088] leading-relaxed">
            Every apartment and house in our collection is visited, measured, and verified before receiving our seal. Pure clarity in leasing.
          </p>

          <ul className="mt-6 space-y-3 text-xs sm:text-sm text-[#889088]">
            <li className="flex items-center gap-3">
              <Mail className="size-4 text-[#DCD6CA] shrink-0" />
              <a href="mailto:concierge@tolet.example" className={linkClass}>
                concierge@tolet.example
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="size-4 text-[#DCD6CA] shrink-0" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="size-4 text-[#DCD6CA] shrink-0" />
              <span>Sat – Thu: 10:00 – 19:00</span>
            </li>
            <li className="flex items-center gap-3">
              <MapPin className="size-4 text-[#DCD6CA] shrink-0" />
              <span>Road 11, Gulshan 2, Dhaka 1212</span>
            </li>
          </ul>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#FAF8F5] mb-4">
                {heading}
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm">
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
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[#FAF8F5] mb-4">
              Neighborhoods
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {neighborhoods.map((n) => (
                <li key={n.slug}>
                  <Link href={`/neighborhoods/${n.slug}`} className={`${linkClass} group flex items-baseline justify-between gap-2 py-0.5`}>
                    <span>{n.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-[#889088] tabular-nums group-hover:bg-[#FAF8F5] group-hover:text-[#191C19] transition-colors">
                      {homesIn(n.name).length}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>

      {/* Bottom bar */}
      <div className="relative z-10 flex flex-col gap-4 border-t border-white/10 px-4 py-6 text-xs text-[#889088] sm:flex-row sm:items-center sm:justify-between sm:px-8 xl:px-12">
        <p>© 2026 Tolet Atelier. Dhaka, Bangladesh. All rights reserved.</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/terms" className={linkClass}>
            Terms
          </Link>
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
          <Link href="/contact" className={linkClass}>
            Contact
          </Link>
          <a
            href="#"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs text-[#889088] hover:border-white hover:text-[#FAF8F5] transition-colors"
          >
            <ArrowUp className="size-3.5" /> Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
