import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Calculator — MathX",
  description: "Perform basic, scientific and advanced mathematical calculations.",
};

export default function CalculatorPage() {
  return (
    <ModulePlaceholder
      name="Calculator"
      badge="Scientific & Numerical Computing"
      description="Perform basic, scientific and advanced mathematical calculations in an interactive workspace with high-precision arithmetic and complex number support."
      iconType="calculator"
    />
  );
}
