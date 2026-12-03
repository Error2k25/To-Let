"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";

const DASHBOARD_PREFIXES = ["/admin", "/owner", "/user"];

export function FooterWrapper() {
  const pathname = usePathname();
  const isDashboard = DASHBOARD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  return isDashboard ? null : <SiteFooter />;
}
