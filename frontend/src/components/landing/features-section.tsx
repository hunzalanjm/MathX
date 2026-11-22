"use client";

import React from "react";
import {
  Calculator,
  LineChart,
  ListOrdered,
  ShieldCheck,
  Layers,
  History,
  Sparkles,
} from "lucide-react";

interface Feature {
  title: string;
  tagline: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const FEATURES: Feature[] = [
  {
    title: "Scientific Computing",
    tagline: "Basic & Advanced",
    description:
      "Perform high-precision calculations, complex matrix operations, trigonometry, and scientific expressions effortlessly.",
    icon: Calculator,
  },
  {
    title: "Interactive Graphs",
    tagline: "2D & 3D Visualization",
    description:
      "Inspect functions, implicit curves, vector fields, and 3D surfaces with intuitive camera orbits and parameter adjustments.",
    icon: LineChart,
  },
  {
    title: "Step-by-Step Solutions",
    tagline: "Analytical Methods",
    description:
      "Solve supported linear, quadratic, and polynomial equations, then review valid algebra steps and verification.",
    icon: ListOrdered,
  },
  {
    title: "Verification",
    tagline: "Rigorous Precision",
    description:
      "Cross-verify symbolic results against numerical estimations to ensure mathematical confidence and accuracy.",
    icon: ShieldCheck,
  },
  {
    title: "Unified Workspace",
    tagline: "All-in-One Platform",
    description:
      "Transition seamlessly between calculating, graphing, solving, and volume integration without switching tools.",
    icon: Layers,
  },
  {
    title: "Saved History",
    tagline: "Continuous Learning",
    description:
      "Easily revisit, export, and build upon past problems, calculations, and visual models across work sessions.",
    icon: History,
  },
];

export function FeaturesSection() {
  return (
    <section
      id="features"
      className="py-20 sm:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200/70 dark:border-slate-800/70 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60 mb-4">
            Platform Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Features / Why <span className="text-[#0577D1]">MathX?</span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Engineered for students, educators, engineers, and researchers who demand
            depth, precision, and visual clarity.
          </p>
        </div>

        {/* 6 Feature Blocks (3 columns desktop, 2 tablets, 1 mobile) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="group relative p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:border-[#0577D1]/50 dark:hover:border-brand-500/50 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Icon & Tagline */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200/70 dark:border-brand-800/60 text-[#0577D1] flex items-center justify-center group-hover:scale-105 group-hover:bg-[#0577D1] group-hover:text-white transition-all duration-200">
                    <Icon className="w-6 h-6 transition-colors" />
                  </div>
                  <span className="text-[11px] font-mono text-[#0577D1] dark:text-brand-400 bg-brand-50/70 dark:bg-brand-950/40 px-2.5 py-1 rounded-md border border-brand-200/60 dark:border-brand-800/50 font-medium">
                    {feature.tagline}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-[#0577D1] dark:group-hover:text-brand-400 transition-colors">
                  {feature.title}
                </h3>

                {/* Description */}
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
