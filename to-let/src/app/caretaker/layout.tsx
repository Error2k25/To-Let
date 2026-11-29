import { RoleSidebar } from "@/components/RoleSidebar";

const CARETAKER_NAV = [
  { href: "/caretaker/dashboard", label: "Dashboard" },
  { href: "/caretaker/buildings", label: "Assigned Buildings" },
  { href: "/caretaker/tenants", label: "Tenants" },
  { href: "/caretaker/rent", label: "Rent & Receipts" },
  { href: "/caretaker/meters", label: "Meter Readings" },
  { href: "/caretaker/maintenance", label: "Maintenance" },
  { href: "/caretaker/notifications", label: "Notifications" },
];

export default function CaretakerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-bg">
      <RoleSidebar subtitle="Caretaker Portal" items={CARETAKER_NAV} />
      <div className="flex-1 overflow-x-clip">
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-16">{children}</main>
      </div>
    </div>
  );
}
