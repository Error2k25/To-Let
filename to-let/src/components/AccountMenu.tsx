"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, LayoutDashboard, LogOut, UserCog } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getRoleDashboard, logOut, useAccount } from "@/lib/auth";
import { ProfileDrawer } from "./ProfileDrawer";

/** "Log in" when signed out; initials + dropdown when signed in. */
export function AccountMenu() {
  const account = useAccount();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!account) {
    if (pathname === "/login" || pathname === "/register" || pathname === "/forgot-password") return null;
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="hidden rounded-full px-4 py-2 font-semibold transition-colors hover:bg-surface sm:block">
        Log in
      </Link>
    );
  }

  const initials = (account.firstName && account.lastName)
    ? `${account.firstName[0]}${account.lastName[0]}`.toUpperCase()
    : account.name
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join("") || "U";

  return (
    <>
      <div ref={box} className="relative">
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" aria-label={`Account: ${account.name}`} className="grid size-10 place-items-center rounded-full bg-ink text-sm font-bold text-board hover:bg-lagoon">
          {initials}
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute top-12 right-0 w-64 origin-top-right rounded-[18px] border-2 border-ink bg-board p-2 shadow-[5px_5px_0_var(--ink)]"
            >
              <div className="px-3 py-2">
                <p className="truncate font-bold">{account.name}</p>
                <p className="text-sm text-muted capitalize">
                  {account.phone}, {account.role}
                </p>
              </div>
              <div className="my-1 h-px bg-line" />
              <Link
                href={getRoleDashboard(account.apiRole || account.role)}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-bold text-accent-deep hover:bg-surface"
              >
                <LayoutDashboard className="size-4" /> Go to Dashboard
              </Link>
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  setProfileOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface"
              >
                <UserCog className="size-4 text-muted" /> Account settings
              </button>
              {(
                [
                  ["/saved", "Saved homes", Heart],
                  ["/list-your-home", account.role === "owner" ? "List a home" : "Let your home", Home],
                ] as const
              ).map(([href, label, Icon]) => (
                <Link key={href} href={href} role="menuitem" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-surface">
                  <Icon className="size-4 text-muted" /> {label}
                </Link>
              ))}
              <button
                role="menuitem"
                onClick={async () => {
                  setOpen(false);
                  await logOut();
                  window.location.href = "/login";
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-surface cursor-pointer"
              >
                <LogOut className="size-4 text-muted" /> Log out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ProfileDrawer open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
