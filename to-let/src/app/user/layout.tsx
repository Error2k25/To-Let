import { RoleSidebar } from "@/components/RoleSidebar";

const USER_NAV = [
  { href: "/user/dashboard", label: "Dashboard" },
  { href: "/user/bills", label: "Bills" },
  { href: "/user/payments", label: "Payments" },
  { href: "/user/maintenance", label: "Maintenance" },
  { href: "/user/disputes", label: "Disputes" },
  { href: "/user/profile", label: "Profile" },
];

export default function UserLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-[#FAF8F5]">
      <RoleSidebar subtitle="Resident Tenancy Suite" items={USER_NAV} />
      <div className="flex-1 overflow-x-clip">
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-14">{children}</main>
      </div>
    </div>
  );
}
