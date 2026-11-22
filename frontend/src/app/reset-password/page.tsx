import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { ResetPasswordForm } from "@/components/auth/password-recovery-forms";

export const metadata: Metadata = {
  title: "Choose a new password — MathX",
  description: "Set a new password for your MathX account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout title="Choose a New Password" subtitle="Set a new password to secure your MathX account.">
      <ResetPasswordForm />
    </AuthLayout>
  );
}
