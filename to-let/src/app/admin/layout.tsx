import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Platform Administration | Tolet Atelier",
  description: "Platform administration and governance suite for Tolet Atelier",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-[#FAF8F5]">
      <AdminSidebar />
      <div className="flex-1 overflow-x-clip">
        <AdminNav />
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-14">{children}</main>
      </div>
    </div>
  );
}
