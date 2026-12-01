"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, LayoutDashboard, LogOut, UserCog } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getRoleDashboard, logOut, useAccount } from "@/lib/auth";
import { ProfileDrawer } from "./ProfileDrawer";

/** "Sign In" when guest; initials badge + architectural dropdown menu when authenticated. */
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
      <Link
        href={`/login?next=${encodeURIComponent(pathname)}`}
        className="hidden rounded-full border border-[#E6E1D8] bg-white px-4 py-2 text-xs font-semibold tracking-wider uppercase text-[#191C19] hover:border-[#191C19] transition-all shadow-2xs sm:block"
      >
        Sign In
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
        <button
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={`Account: ${account.name}`}
          className="grid size-9 sm:size-10 place-items-center rounded-full bg-[#191C19] text-xs sm:text-sm font-semibold tracking-wider text-[#FAF8F5] hover:bg-[#2B302B] transition-all shadow-xs"
        >
          {initials}
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              role="menu"
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="absolute top-12 right-0 w-64 origin-top-right rounded-2xl border border-[#E6E1D8] bg-white p-2 shadow-[0_12px_36px_rgba(25,28,25,0.08)] z-50"
            >
              <div className="px-3 py-2.5">
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-[#889088] block">
                  AUTHENTICATED DOSSIER
                </span>
                <p className="truncate font-display text-sm font-normal text-[#191C19] mt-0.5">{account.name}</p>
                <p className="text-[11px] font-mono text-[#586058] mt-0.5 capitalize">
                  {account.phone} • {account.role}
                </p>
              </div>
              <div className="my-1 h-px bg-[#E6E1D8]" />
              <Link
                href={getRoleDashboard(account.apiRole || account.role)}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#4E6051] hover:bg-[#FAF8F5] transition-colors"
              >
                <LayoutDashboard className="size-3.5" /> Workspace Dashboard
              </Link>
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  setProfileOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#191C19] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
              >
                <UserCog className="size-3.5 text-[#889088]" /> Account Credentials
              </button>
              {(
                [
                  ["/saved", "Saved Dossier", Heart],
                  ["/list-your-home", account.role === "owner" ? "List a Residence" : "Owner Advisory", Home],
                ] as const
              ).map(([href, label, Icon]) => (
                <Link
                  key={href}
                  href={href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#191C19] hover:bg-[#FAF8F5] transition-colors"
                >
                  <Icon className="size-3.5 text-[#889088]" /> {label}
                </Link>
              ))}
              <div className="my-1 h-px bg-[#E6E1D8]" />
              <button
                role="menuitem"
                onClick={async () => {
                  setOpen(false);
                  await logOut();
                  window.location.href = "/login";
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#C2361C] hover:bg-[#FDF2F0] transition-colors cursor-pointer"
              >
                <LogOut className="size-3.5" /> Sign out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ProfileDrawer open={profileOpen} onClose={() => setProfileOpen(false)} />
    </>
  );
}
