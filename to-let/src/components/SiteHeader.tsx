"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { logOut, useAccount } from "@/lib/auth";
import { AccountMenu } from "./AccountMenu";
import { SavedDrawer } from "./SavedDrawer";
import { LanguageSwitcher } from "./LanguageSwitcher";

const NAV = [
  ["/explore", "Explore"],
  ["/neighborhoods", "Neighborhoods"],
  ["/how-it-works", "How It Works"],
  ["/list-your-home", "List a Home"],
] as const;

const MORE = [
  ["/saved", "Saved Residences"],
  ["/about", "About Us"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;

const noop = () => () => {};

/** Architectural floating header inspired by Northline Atelier. Hides on scroll down, returns on scroll up. */
export function SiteHeader() {
  const { scrollY } = useScroll();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [raised, setRaised] = useState(false);
  const [menu, setMenu] = useState(false);
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const account = useAccount();
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const hide = y > 160 && y > prev;
    if (hide !== hidden) {
      setHidden(hide);
      document.documentElement.style.setProperty("--header-h", hide ? "0px" : "4.5rem");
    }
    setRaised(y > 8);
  });

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    const root = document.documentElement;
    root.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return (
    <motion.header
      animate={{ y: hidden ? "-100%" : "0%" }}
      transition={{ type: "spring", stiffness: 380, damping: 38 }}
      className={`sticky top-0 z-40 bg-[#FAF8F5]/90 backdrop-blur-md transition-all duration-300 ${
        raised ? "border-b border-[#E6E1D8] shadow-[0_4px_24px_rgba(25,28,25,0.03)]" : "border-b border-transparent"
      }`}
    >
      <nav className="flex h-18 items-center justify-between px-4 sm:px-8 xl:px-12" aria-label="Main">
        {/* Brand identity */}
        <Link href="/" className="group flex items-center gap-3.5" aria-label="Tolet Atelier home">
          <div className="grid size-9.5 place-items-center rounded-lg border border-[#E6E1D8] bg-white transition-colors duration-300 group-hover:border-[#191C19]">
            <svg viewBox="0 0 24 24" className="size-5 text-[#191C19]" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1v-9.5z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#191C19] leading-none">
              TOLET
            </span>
            <span className="text-[9px] font-semibold tracking-[0.26em] uppercase text-[#889088] leading-tight mt-0.5">
              ATELIER
            </span>
          </div>
        </Link>

        {/* Center / Desktop navigation */}
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV.map(([href, label]) => {
            const isCurrent = active(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`relative block rounded-full px-4 py-2 text-[11px] font-semibold tracking-[0.18em] uppercase transition-colors duration-200 ${
                    isCurrent ? "text-[#191C19]" : "text-[#586058] hover:text-[#191C19]"
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-full bg-[#EBE5DC]/60"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right utility items */}
        <div className="flex items-center gap-2 sm:gap-3 text-sm">
          <SavedDrawer />
          <LanguageSwitcher />
          <div className="hidden sm:block">
            <AccountMenu />
          </div>

          <Link
            href="/explore"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#191C19] px-4.5 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#FAF8F5] transition-all duration-300 hover:bg-[#2F362F] hover:shadow-sm"
          >
            <span>Explore</span>
            <ArrowUpRight className="size-3.5" />
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenu(true)}
            aria-label="Open menu"
            aria-expanded={menu}
            className="grid size-10 place-items-center rounded-full border border-[#E6E1D8] bg-white text-[#191C19] hover:bg-[#F3EFEA] transition-colors lg:hidden"
          >
            <Menu className="size-4.5" />
          </button>
        </div>
      </nav>

      {/* Mobile navigation sheet */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {menu && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-[#191C19] px-6 pt-5 pb-8 text-[#FAF8F5] sm:px-10"
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-xl font-bold tracking-tight text-[#FAF8F5]">TOLET</span>
                    <span className="text-[10px] tracking-[0.25em] uppercase text-[#889088]">ATELIER</span>
                  </div>
                  <button
                    onClick={() => setMenu(false)}
                    aria-label="Close menu"
                    autoFocus
                    className="grid size-10 place-items-center rounded-full border border-white/20 text-[#FAF8F5] hover:bg-white/10 transition-colors"
                  >
                    <X className="size-5" />
                  </button>
                </div>

                <ul className="mt-8 space-y-3">
                  {NAV.map(([href, label], i) => (
                    <motion.li
                      key={href}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.04 }}
                    >
                      <Link
                        href={href}
                        onClick={() => setMenu(false)}
                        className={`font-display block py-2 text-3xl sm:text-4xl transition-colors hover:text-[#DCD6CA] ${
                          active(href) ? "text-[#FAF8F5] italic" : "text-[#889088]"
                        }`}
                      >
                        {label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-6">
                  {account ? (
                    <>
                      <p className="w-full text-sm text-[#889088]">Signed in as {account.name}</p>
                      <button
                        onClick={async () => {
                          setMenu(false);
                          await logOut();
                          window.location.href = "/login";
                        }}
                        className="rounded-full border border-white/30 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-white hover:text-[#191C19] transition-colors"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMenu(false)}
                        className="rounded-full bg-[#FAF8F5] px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:bg-[#EBE5DC] transition-colors"
                      >
                        Log in
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMenu(false)}
                        className="rounded-full border border-white/30 px-6 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#FAF8F5] hover:bg-white hover:text-[#191C19] transition-colors"
                      >
                        Create account
                      </Link>
                    </>
                  )}
                </div>

                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-sm text-[#889088]">
                  {MORE.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setMenu(false)} className="hover:text-[#FAF8F5] transition-colors">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </motion.header>
  );
}
