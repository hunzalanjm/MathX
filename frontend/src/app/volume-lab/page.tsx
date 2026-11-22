import { Metadata } from "next";
import "katex/dist/katex.min.css";
import { VolumeLabWorkspace } from "@/components/modules/volume-lab-workspace";

export const metadata: Metadata = {
  title: "Volume Lab — MathX",
  description: "Calculate sphere, cone and spherical-cap volumes with Cartesian or spherical triple integration and interactive 3D surfaces.",
};

export default function VolumeLabPage() {
  return <VolumeLabWorkspace />;
}
