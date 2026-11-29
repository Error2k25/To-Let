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
    <aside className="hidden sm:flex w-64 flex-col border-r-2 border-ink bg-lagoon text-board px-4 py-8">
      <Link href="/" className="type-sign text-3xl text-accent font-bold mb-8 block">
        To-Let
      </Link>
      <nav className="space-y-2">
        {LINKS.map(({ href, label }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl font-semibold transition-colors ${
                active
                  ? "bg-accent text-ink"
                  : "text-board/90 hover:bg-board/20"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-6 border-t-2 border-board/70 text-sm text-board/60">
        Platform administration
      </div>
    </aside>
  );
}
