import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Math Solver — MathX",
  description: "Solve mathematical problems and explore supported solution steps and mathematical methods.",
};

export default function SolverPage() {
  return (
    <ModulePlaceholder
      name="Math Solver"
      badge="Symbolic & Analytical Engine"
      description="Solve algebraic, trigonometric, and calculus problems with transparent step-by-step mathematical reasoning and verified solutions."
      iconType="solver"
    />
  );
}
