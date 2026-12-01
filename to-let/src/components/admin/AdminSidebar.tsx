"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/buildings", label: "Buildings" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/notifications", label: "Notifications" },
  { href: "/admin/support", label: "Support" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden sm:flex w-64 flex-col border-r border-[#E6E1D8]/20 bg-[#191C19] text-[#FAF8F5] px-5 py-8 shrink-0">
      <div className="mb-8">
        <span className="text-[9px] font-semibold tracking-[0.24em] uppercase text-white/50 block mb-1">
          PLATFORM GOVERNANCE
        </span>
        <Link href="/" className="font-display text-2xl font-normal text-[#FAF8F5] tracking-tight block">
          Tolet Atelier
        </Link>
      </div>

      <nav className="space-y-1">
        {LINKS.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                active
                  ? "bg-white/10 text-[#FAF8F5] font-semibold border-l-2 border-[#4E6051]"
                  : "text-[#889088] hover:bg-white/5 hover:text-[#FAF8F5]"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 border-t border-white/10">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#889088] block">
          Platform Administration
        </span>
        <Link
          href="/"
          className="text-xs text-[#889088] hover:text-[#FAF8F5] underline underline-offset-2 mt-2 block transition-colors"
        >
          ← Return to Public Gallery
        </Link>
      </div>
    </aside>
  );
}
