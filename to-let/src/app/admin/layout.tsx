import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Admin — To-Let",
  description: "Platform administration for To-Let",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh bg-bg">
      <AdminSidebar />
      <div className="flex-1 overflow-x-clip">
        <AdminNav />
        <main className="px-4 sm:px-8 xl:px-12 py-8 sm:py-16">{children}</main>
      </div>
    </div>
  );
}
