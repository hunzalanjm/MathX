import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/auth/password-recovery-forms";

export const metadata: Metadata = {
  title: "Reset password — MathX",
  description: "Request a secure password reset link for your MathX account.",
};

export default function ForgotPasswordPage({ searchParams }: { searchParams?: { error?: string } }) {
  return (
    <AuthLayout title="Reset Your Password" subtitle="Enter the email address linked to your MathX account and we’ll send reset instructions.">
      <ForgotPasswordForm invalidLink={searchParams?.error === "link"} />
    </AuthLayout>
  );
}
