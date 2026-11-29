import { RoleSidebar } from "@/components/RoleSidebar";

const OWNER_NAV = [
  { href: "/owner/dashboard", label: "Dashboard" },
  { href: "/owner/buildings", label: "Buildings" },
  { href: "/owner/tenants", label: "Tenants" },
  { href: "/owner/rent", label: "Rent" },
  { href: "/owner/utilities", label: "Utilities" },
  { href: "/owner/maintenance", label: "Maintenance" },
  { href: "/owner/reports", label: "Finances & Reports" },
  { href: "/owner/caretakers", label: "Caretakers" },
];

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-bg">
      <RoleSidebar subtitle="Owner Portal" items={OWNER_NAV} />
      <div className="flex-1 overflow-x-clip">
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-16">{children}</main>
      </div>
    </div>
  );
}
