import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Graphing Engine — MathX",
  description: "Explore mathematical equations through interactive 2D and 3D graphical visualization.",
};

export default function GraphingPage() {
  return (
    <ModulePlaceholder
      name="Graphing Engine"
      badge="2D & 3D Mathematical Visualization"
      description="Explore mathematical equations, parametric curves, implicit plots and dynamic 3D surfaces through high-performance GPU-accelerated graphics."
      iconType="graphing"
    />
  );
}
