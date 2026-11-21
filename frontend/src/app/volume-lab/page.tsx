import { Metadata } from "next";
import { ModulePlaceholder } from "@/components/module-placeholder";

export const metadata: Metadata = {
  title: "Volume Lab — MathX",
  description: "Explore geometric volumes, integration, coordinate systems and 3D mathematical visualization.",
};

export default function VolumeLabPage() {
  return (
    <ModulePlaceholder
      name="Volume Lab"
      badge="Geometry & Multivariable Integration"
      description="Explore geometric volumes, solids of revolution, triple integrals, and cylindrical/spherical coordinate transformations in 3D."
      iconType="volume-lab"
    />
  );
}
