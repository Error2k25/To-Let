"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavItem {
  href: string;
  label: string;
}

interface RoleSidebarProps {
  title?: string;
  subtitle: string;
  items: NavItem[];
}

export function RoleSidebar({ title = "To-Let", subtitle, items }: RoleSidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="hidden sm:flex w-64 flex-col border-r-2 border-ink bg-lagoon text-board px-4 py-8 shrink-0">
      <Link href="/" className="type-sign text-3xl text-accent font-bold mb-8 block">
        {title}
      </Link>
      <nav className="space-y-2">
        {items.map(({ href, label }) => {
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
        {subtitle}
      </div>
    </aside>
  );
}
