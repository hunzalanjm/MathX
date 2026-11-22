import { Metadata } from "next";
import "katex/dist/katex.min.css";
import { CalculatorWorkspace } from "@/components/modules/calculator-workspace";

export const metadata: Metadata = {
  title: "Calculator — MathX",
  description: "Perform basic, scientific and advanced mathematical calculations.",
};

export default function CalculatorPage() {
  return <CalculatorWorkspace />;
}
