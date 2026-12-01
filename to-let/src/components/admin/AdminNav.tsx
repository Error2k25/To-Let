"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Home, Building, User, CreditCard, FileText, Bell, Settings, LifeBuoy } from "lucide-react";
import { logOut } from "@/lib/auth";

const NAV: { href: string; label: string; icon: React.ElementType }[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: Home },
  { href: "/admin/users", label: "Users", icon: User },
  { href: "/admin/buildings", label: "Buildings", icon: Building },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/reports", label: "Reports", icon: FileText },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/support", label: "Support", icon: LifeBuoy },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();

  async function handleLogout() {
    await logOut();
    window.location.href = "/login";
  }

  return (
    <nav className="border-b border-[#E6E1D8] bg-white px-4 sm:px-8 xl:px-12 py-3 shadow-2xs overflow-x-auto">
      <div className="flex items-center gap-2 sm:gap-3 min-w-max">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
                active
                  ? "bg-[#191C19] text-[#FAF8F5] shadow-xs"
                  : "text-[#586058] hover:bg-[#FAF8F5] hover:text-[#191C19]"
              }`}
            >
              <item.icon className="size-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={handleLogout}
          className="ml-auto flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#C2361C] hover:bg-[#FDF2F0] transition-colors cursor-pointer"
        >
          <LogOut className="size-3.5" /> Sign out
        </button>
      </div>
    </nav>
  );
}
