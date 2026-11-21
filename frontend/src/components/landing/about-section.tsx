"use client";

import React from "react";
import { CheckCircle2, Cpu, LineChart, Binary } from "lucide-react";
import { Interactive3DGraph } from "./interactive-3d-graph";

const HIGHLIGHTS = [
  {
    icon: Cpu,
    title: "Unified Workspace",
    text: "Calculate, solve, graph, and inspect in a single intuitive interface.",
  },
  {
    icon: LineChart,
    title: "Interactive 3D Geometry",
    text: "Rotate, inspect, and evaluate dynamic surfaces in real-time.",
  },
  {
    icon: Binary,
    title: "Precision & Speed",
    text: "High-performance computational algorithms and step-by-step methods.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="py-20 sm:py-28 bg-white dark:bg-surface-dark relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Text & Value Propositions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60">
              Interactive Mathematics
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              About <span className="text-[#0577D1]">MathX</span>
            </h2>

            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              MathX is an interactive mathematical computing and graphing platform
              designed to make mathematics easier to calculate, visualize and
              understand.
            </p>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              It combines numerical calculations, graphical exploration, symbolic
              problem solving and geometric volume analysis into a unified
              workspace. Instead of switching between multiple mathematical tools,
              users can explore different mathematical operations through a single
              platform.
            </p>

            {/* Feature highlights list */}
            <div className="pt-4 space-y-3.5">
              {HIGHLIGHTS.map((item) => (
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 p-1.5 rounded-lg bg-brand-50 dark:bg-brand-950/50 text-[#0577D1] border border-brand-200/60 dark:border-brand-800/60 flex-shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#0577D1]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {item.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: 3D Visualization */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="w-full">
              <Interactive3DGraph />
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-3 text-center">
              Interactive 3D mathematical surface • Touch or drag to rotate • Scroll to zoom
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
