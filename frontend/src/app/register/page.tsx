import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Sign up — MathX",
  description: "Create your MathX account.",
};

export default function RegisterPage() {
  return (
    <ModulePlaceholder
      name="Create MathX Account"
      badge="Join MathX"
      description="Account registration, cloud persistence, and collaborative workspaces are currently in active preparation."
      iconType="register"
    />
  );
}
