import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Log in — MathX",
  description: "Sign in to your MathX workspace.",
};

export default function LoginPage() {
  return (
    <ModulePlaceholder
      name="User Authentication"
      badge="Account & Workspaces"
      description="The MathX authentication system and cloud workspace sync will be enabled in a future release."
      iconType="login"
    />
  );
}
