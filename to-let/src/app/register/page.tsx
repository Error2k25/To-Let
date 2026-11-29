import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <AuthShell title="Create your account" intro="It takes a minute. We'll text a code to confirm your number." sign={["To-let", "বাসা ভাড়া হবে"]}>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
