"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, X } from "lucide-react";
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
  ["/how-it-works", "How it works"],
  ["/list-your-home", "List your home"],
] as const;
const MORE = [
  ["/saved", "Saved homes"],
  ["/about", "About"],
  ["/faq", "FAQ"],
  ["/contact", "Contact"],
] as const;
const noop = () => () => {};

/** Hides while scrolling down, returns on scroll up. Publishes its visible height as --header-h. */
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
      document.documentElement.style.setProperty("--header-h", hide ? "0px" : "4rem");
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
      className={`sticky top-0 z-40 bg-bg/85 backdrop-blur-md transition-shadow duration-300 ${raised ? "shadow-[0_1px_0_var(--line)]" : ""}`}
    >
      <nav className="flex h-16 items-center justify-between px-4 sm:px-8 xl:px-12" aria-label="Main">
        <Link href="/" className="group flex items-center gap-3" aria-label="Tolet home">
          <span className="type-sign -rotate-3 rounded-[4px] border-2 border-ink bg-board px-2 pt-1 pb-0.5 text-base sm:text-lg text-accent shadow-[3px_3px_0_var(--ink)] transition-transform duration-300 ease-out group-hover:rotate-2">
            To-let
          </span>
          <span className="text-base sm:text-lg font-bold tracking-tight">Tolet</span>
        </Link>
        <div className="flex items-center gap-1 text-[15px] font-medium lg:gap-2">
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Link href={href} aria-current={active(href) ? "page" : undefined} className="relative block rounded-full px-4 py-2 transition-colors hover:bg-surface">
                  {active(href) && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-full bg-surface" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                  <span className="relative">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <SavedDrawer />
          <AccountMenu />
          <LanguageSwitcher />
          <button onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menu} className="ml-1 grid size-10 place-items-center rounded-full border-2 border-ink hover:bg-ink hover:text-board lg:hidden">
            <Menu className="size-5" />
          </button>
        </div>
      </nav>

      {/* Portal: this header's backdrop-blur would trap a position:fixed sheet inside it. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {menu && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="Menu"
                className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-lagoon px-4 pt-4 pb-6 sm:pb-8 text-board sm:px-8"
                initial={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2rem)" }}
                animate={{ clipPath: "circle(150% at calc(100% - 2.5rem) 2rem)" }}
                exit={{ clipPath: "circle(0% at calc(100% - 2.5rem) 2rem)" }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex justify-end">
                  <button onClick={() => setMenu(false)} aria-label="Close menu" autoFocus className="grid size-10 place-items-center rounded-full border-2 border-board hover:bg-board hover:text-ink">
                    <X className="size-5" />
                  </button>
                </div>
                <ul className="mt-4 sm:mt-6">
                  {NAV.map(([href, label], i) => (
                    <motion.li key={href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                      <Link href={href} onClick={() => setMenu(false)} className={`type-sign block py-1.5 text-[clamp(2.6rem,11vw,4rem)] ${active(href) ? "text-accent" : ""}`}>
                        {label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-6 sm:mt-8 flex flex-wrap gap-3 border-t border-board/25 pt-4 sm:pt-6">
                  {account ? (
                    <>
                      <p className="w-full text-board/80">Signed in as {account.name}</p>
                      <button
                        onClick={async () => {
                          setMenu(false);
                          await logOut();
                          window.location.href = "/login";
                        }}
                        className="rounded-full border-2 border-board px-5 py-2.5 font-bold hover:bg-board hover:text-ink cursor-pointer"
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <Link href="/login" onClick={() => setMenu(false)} className="rounded-full bg-accent px-5 py-2.5 font-bold text-ink hover:bg-board">
                        Log in
                      </Link>
                      <Link href="/register" onClick={() => setMenu(false)} className="rounded-full border-2 border-board px-5 py-2.5 font-bold hover:bg-board hover:text-ink">
                        Create account
                      </Link>
                    </>
                  )}
                </div>
                <ul className="mt-4 sm:mt-6 flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-3 text-base sm:text-lg">
                  {MORE.map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setMenu(false)} className="text-board/80 hover:text-board">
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
