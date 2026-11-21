import { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Log in — MathX",
  description: "Sign in to access your interactive mathematical workspaces and calculations.",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to access your interactive mathematical workspaces and calculations."
    >
      <LoginForm />
    </AuthLayout>
  );
}
