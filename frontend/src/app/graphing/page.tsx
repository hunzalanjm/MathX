import { Metadata } from "next";
import { GraphingWorkspace } from "@/components/modules/graphing-workspace";

export const metadata: Metadata = {
  title: "Graphing Engine — MathX",
  description: "Explore mathematical equations through interactive 2D and 3D graphical visualization.",
};

export default function GraphingPage() {
  return <GraphingWorkspace />;
}
