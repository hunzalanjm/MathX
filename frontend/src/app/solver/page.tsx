import { Metadata } from "next";
import "katex/dist/katex.min.css";
import { SolverWorkspace } from "@/components/modules/solver-workspace";

export const metadata: Metadata = {
  title: "Math Solver — MathX",
  description: "Solve linear, quadratic, and polynomial equations, and simplify, factor, or expand algebraic expressions.",
};

export default function SolverPage() {
  return <SolverWorkspace />;
}
