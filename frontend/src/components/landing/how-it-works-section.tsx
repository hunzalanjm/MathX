"use client";

import React from "react";
import { LayoutGrid, Edit3, Cpu, CheckCircle } from "lucide-react";

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STEPS: Step[] = [
  {
    number: "01",
    title: "Select a Module",
    description: "Choose Calculator, Graphing, Solver or Volume Lab based on your current mathematical goal.",
    icon: LayoutGrid,
  },
  {
    number: "02",
    title: "Enter Mathematics",
    description: "Enter equations, expressions, values or integration bounds with responsive mathematical syntax.",
    icon: Edit3,
  },
  {
    number: "03",
    title: "Compute & Visualize",
    description: "MathX calculates, solves or visualizes your mathematical input in high-performance 2D or 3D.",
    icon: Cpu,
  },
  {
    number: "04",
    title: "Understand the Result",
    description: "Explore results, supported solution steps, coordinate projections, and verification details.",
    icon: CheckCircle,
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-white dark:bg-surface-dark relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 sm:mb-20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60 mb-4">
            Workflow & Process
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How <span className="text-[#0577D1]">MathX</span> Works
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-300">
            A frictionless, streamlined progression from raw mathematical concepts to
            rigorous insight.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {/* Subtle connection line on desktop */}
          <div className="hidden lg:block absolute top-1/2 left-[12%] right-[12%] h-[2px] bg-gradient-to-r from-brand-100 via-brand-400 to-brand-100 dark:from-slate-800 dark:via-brand-600 dark:to-slate-800 -translate-y-12 -z-0" />

          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative z-10 flex flex-col items-center text-center p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-700 transition-all duration-300 group"
              >
                {/* Step Number Badge */}
                <div className="w-14 h-14 rounded-2xl bg-brand-50 dark:bg-brand-950/70 border-2 border-[#0577D1]/30 text-[#0577D1] dark:text-brand-300 flex items-center justify-center font-mono font-bold text-lg mb-6 shadow-sm group-hover:scale-110 group-hover:border-[#0577D1] group-hover:bg-[#0577D1] group-hover:text-white transition-all duration-300">
                  {step.number}
                </div>

                {/* Step Icon */}
                <div className="mb-4 text-slate-500 dark:text-slate-400 group-hover:text-[#0577D1] transition-colors">
                  <Icon className="w-6 h-6" />
                </div>

                {/* Step Title */}
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>

                {/* Step Description */}
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
