import { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Sign up — MathX",
  description: "Create your MathX account to compute, graph, and explore mathematics.",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create Your MathX Account"
      subtitle="Join MathX to compute, graph, and explore mathematics in a unified environment."
    >
      <SignupForm />
    </AuthLayout>
  );
}
