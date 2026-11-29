import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = { title: "Admin Log in", robots: { index: false } };

export default function AdminLoginPage() {
  return (
    <AuthShell title="Admin sign in" intro="Enter your platform admin credentials." sign={["Admin", "অ্যাডমিন"]}>
      <Suspense>
        <AdminLoginForm />
      </Suspense>
    </AuthShell>
  );
}
