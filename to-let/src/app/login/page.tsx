import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" intro="Log in with the email address and password you signed up with." sign={["Come in", "ভেতরে আসুন"]}>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
