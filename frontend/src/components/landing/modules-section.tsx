"use client";

import React from "react";
import Link from "next/link";
import {
  Calculator,
  LineChart,
  Brain,
  Box,
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface ModuleData {
  id: string;
  title: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  features: string[];
  beta?: boolean;
}

const MODULES: ModuleData[] = [
  {
    id: "calculator",
    title: "Calculator",
    badge: "Scientific & Numerical",
    description:
      "Perform basic, scientific and advanced mathematical calculations in an interactive workspace.",
    icon: Calculator,
    href: "/calculator",
    features: [
      "Precision arithmetic",
      "Trigonometry & logarithmic functions",
      "Matrix operations & complex numbers",
    ],
  },
  {
    id: "graphing",
    title: "Graphing Engine",
    badge: "2D & 3D Visualization",
    description:
      "Explore mathematical equations through interactive 2D and 3D graphical visualization.",
    icon: LineChart,
    href: "/graphing",
    features: [
      "Real-time function plotting",
      "Dynamic 3D surfaces & curves",
      "Parametric & polar coordinate support",
    ],
  },
  {
    id: "solver",
    title: "Math Solver",
    beta: true,
    badge: "Symbolic & Analytical",
    description:
      "Solve mathematical problems and explore supported solution steps and mathematical methods.",
    icon: Brain,
    href: "/solver",
    features: [
      "Supported algebra solution steps",
      "Linear, quadratic & polynomial equations",
      "Simplify, expand & factor expressions",
    ],
  },
  {
    id: "volume-lab",
    title: "Volume Lab",
    badge: "Geometry & Integration",
    description:
      "Calculate sphere, cone, and spherical-cap volumes through triple integration and inspect their interactive 3D surfaces.",
    icon: Box,
    href: "/volume-lab",
    features: [
      "Spheres, cones & spherical caps",
      "Cartesian & spherical integration",
      "Interactive 3D surface models",
    ],
  },
];

export function ModulesSection() {
  return (
    <section
      id="modules"
      className="py-20 sm:py-28 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200/70 dark:border-slate-800/70 relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60 mb-4">
            Unified Ecosystem
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Math<span className="text-[#0577D1]">X</span> Modules
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            Four specialized mathematical computing tools seamlessly integrated into
            one continuous learning and discovery environment.
          </p>
        </div>

        {/* 4 Module Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {MODULES.map((module) => {
            const Icon = module.icon;
            return (
              <Link
                key={module.id}
                href={module.href}
                className="group relative flex flex-col justify-between p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:shadow-brand-500/10 hover:border-[#0577D1]/50 dark:hover:border-brand-500/50 transition-all duration-300 transform hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                {/* Top Badge & Icon */}
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-950/60 border border-brand-200/70 dark:border-brand-800/60 text-[#0577D1] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#0577D1] group-hover:text-white transition-all duration-300 shadow-sm">
                      <Icon className="w-6 h-6 transition-colors" />
                    </div>
                    <span className="text-[11px] font-mono font-medium px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                      {module.badge}
                    </span>
                  </div>

                  <h3 className="flex flex-wrap items-center gap-2 text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#0577D1] dark:group-hover:text-brand-400 transition-colors mb-2.5">
                    {module.title}
                    {module.beta && <span className="rounded border border-amber-300/80 bg-amber-50 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-amber-700 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">BETA</span>}
                  </h3>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                    {module.description}
                  </p>

                  {/* Bullet features */}
                  <ul className="space-y-2 mb-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                    {module.features.map((feat, i) => (
                      <li
                        key={i}
                        className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0577D1]" />
                        {feat}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card Action Link */}
                <div className="pt-2 flex items-center justify-between text-xs font-semibold text-[#0577D1] group-hover:text-[#0465b5] transition-colors">
                  <span>Open Module</span>
                  <div className="w-7 h-7 rounded-lg bg-brand-50 dark:bg-brand-950/60 group-hover:bg-[#0577D1] group-hover:text-white flex items-center justify-center transition-all duration-200">
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
