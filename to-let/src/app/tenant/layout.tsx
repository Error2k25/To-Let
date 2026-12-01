import { RoleSidebar } from "@/components/RoleSidebar";

const TENANT_NAV = [
  { href: "/tenant/dashboard", label: "Dashboard" },
  { href: "/tenant/bills", label: "Bills" },
  { href: "/tenant/payments", label: "Payments" },
  { href: "/tenant/maintenance", label: "Maintenance" },
  { href: "/tenant/disputes", label: "Disputes" },
  { href: "/tenant/profile", label: "Profile" },
];

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-[#FAF8F5]">
      <RoleSidebar subtitle="Resident Tenancy Suite" items={TENANT_NAV} />
      <div className="flex-1 overflow-x-clip">
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-14">{children}</main>
      </div>
    </div>
  );
}
