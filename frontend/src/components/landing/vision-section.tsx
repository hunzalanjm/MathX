"use client";

import React, { useState } from "react";
import { Sparkles, Compass, Lightbulb, Zap } from "lucide-react";
import { MathNotation } from "@/components/math-notation";

const MATH_NODES = [
  {
    id: "euler",
    formula: "e^{i\\pi} + 1 = 0",
    shortLabel: "Euler",
    name: "Euler's Identity",
    desc: "Unifying analysis, geometry, and arithmetic",
    x: 20,
    y: 25,
  },
  {
    id: "gauss",
    formula: "\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}",
    shortLabel: "Gaussian",
    name: "Gaussian Integral",
    desc: "Foundational normal distribution & calculus",
    x: 75,
    y: 22,
  },
  {
    id: "golden",
    formula: "\\Phi = \\frac{1 + \\sqrt{5}}{2}",
    shortLabel: "Golden ratio",
    name: "Golden Ratio",
    desc: "Symmetry, natural patterns & recursive growth",
    x: 82,
    y: 72,
  },
  {
    id: "stokes",
    formula: "\\oint_{\\partial \\Sigma} \\mathbf{F} \\cdot d\\mathbf{r} = \\iint_{\\Sigma} (\\nabla \\times \\mathbf{F}) \\cdot d\\mathbf{S}",
    shortLabel: "Stokes",
    name: "Stokes' Theorem",
    desc: "Boundary circulation and vector surface flux",
    x: 22,
    y: 78,
  },
];

export function VisionSection() {
  const [activeNode, setActiveNode] = useState<string>("euler");

  const currentNode = MATH_NODES.find((n) => n.id === activeNode) || MATH_NODES[0];

  return (
    <section id="vision" className="py-20 sm:py-28 bg-white dark:bg-surface-dark relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 -left-32 w-96 h-96 bg-brand-200/20 dark:bg-brand-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-80 h-80 bg-brand-100/30 dark:bg-brand-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Vision Statement */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60">
              <Sparkles className="w-3.5 h-3.5 text-[#0577D1]" />
              Guiding Philosophy
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
              Our <span className="text-[#0577D1]">Vision</span>
            </h2>

            <p className="text-lg sm:text-xl text-slate-700 dark:text-slate-200 font-medium leading-relaxed">
              Our vision is to create a unified interactive mathematical environment
              where mathematics is not only calculated but also visualized,
              explored and understood.
            </p>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              MathX aims to bridge the gap between mathematical theory and
              interactive computational learning. By merging immediate visual
              feedback with symbolic exactness, we empower learners and
              professionals to discover the deeper geometry hidden behind every
              equation.
            </p>

            {/* Interactive equation inspection callout */}
            <div className="mt-8 p-5 rounded-2xl bg-brand-50/60 dark:bg-slate-900/80 border border-brand-200/80 dark:border-slate-800 backdrop-blur-sm shadow-sm">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#0577D1] uppercase tracking-wide mb-1.5">
                <Lightbulb className="w-4 h-4 text-[#0577D1]" />
                Selected Fundamental Principle
              </div>
              <div className="text-base font-bold text-slate-900 dark:text-white">
                {currentNode.name}
              </div>
              <div className="my-2 max-w-full rounded-lg border border-brand-100 bg-white px-3 py-3 text-center text-[#0577D1] dark:border-slate-800 dark:bg-slate-950 dark:text-brand-300">
                <MathNotation latex={currentNode.formula} display className="text-sm sm:text-base" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                {currentNode.desc}
              </p>
            </div>
          </div>

          {/* Right Column: Original Geometric Composition */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-[460px] aspect-square rounded-3xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-xl p-6 flex items-center justify-center overflow-hidden group">
              {/* Radial background rings */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-[380px] h-[380px] rounded-full border border-dashed border-slate-300/60 dark:border-slate-700/60 animate-spin motion-reduce:animate-none" style={{ animationDuration: "60s" }} />
                <div className="w-[280px] h-[280px] rounded-full border border-slate-200 dark:border-slate-800 animate-spin motion-reduce:animate-none" style={{ animationDuration: "40s", animationDirection: "reverse" }} />
                <div className="w-[180px] h-[180px] rounded-full border border-brand-300/30 dark:border-brand-700/30" />
                <div className="w-[80px] h-[80px] rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-400/40" />
              </div>

              {/* Fibonacci Golden Spiral SVG Vector */}
              <svg
                viewBox="0 0 400 400"
                className="w-full h-full text-[#0577D1] relative z-0 pointer-events-none drop-shadow-md"
                fill="none"
              >
                {/* Coordinate Crosshairs */}
                <line x1="200" y1="20" x2="200" y2="380" stroke="currentColor" strokeOpacity="0.15" strokeDasharray="4 4" />
                <line x1="20" y1="200" x2="380" y2="200" stroke="currentColor" strokeOpacity="0.15" strokeDasharray="4 4" />

                {/* Mathematical Golden Spiral Arc */}
                <path
                  d="M 200,200 
                     A 10,10 0 0,1 210,200 
                     A 20,20 0 0,1 190,200 
                     A 30,30 0 0,1 230,200 
                     A 50,50 0 0,1 150,200 
                     A 80,80 0 0,1 280,200 
                     A 130,130 0 0,1 70,200 
                     A 210,210 0 0,1 390,200"
                  stroke="#0577D1"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="transition-all duration-700"
                />

                {/* Connecting lines between nodes */}
                <line x1="100" y1="100" x2="200" y2="200" stroke="#0577D1" strokeOpacity="0.25" strokeWidth="1.5" />
                <line x1="300" y1="90" x2="200" y2="200" stroke="#0577D1" strokeOpacity="0.25" strokeWidth="1.5" />
                <line x1="320" y1="300" x2="200" y2="200" stroke="#0577D1" strokeOpacity="0.25" strokeWidth="1.5" />
                <line x1="90" y1="310" x2="200" y2="200" stroke="#0577D1" strokeOpacity="0.25" strokeWidth="1.5" />
              </svg>

              {/* Central Glowing Sigma Symbol */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-xl bg-[#0577D1] shadow-lg shadow-[#0577D1]/30 flex items-center justify-center text-white pointer-events-none">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-6 h-6"
                >
                  <path d="M19 4H5l7 8-7 8h14" />
                </svg>
              </div>

              {/* Interactive Mathematical Formula Nodes */}
              {MATH_NODES.map((node) => {
                const isSelected = activeNode === node.id;
                return (
                  <button
                    key={node.id}
                    onClick={() => setActiveNode(node.id)}
                    type="button"
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 px-2.5 py-1.5 rounded-xl border text-[11px] sm:text-xs font-mono font-bold transition-all duration-300 shadow-md ${
                      isSelected
                        ? "bg-[#0577D1] text-white border-[#0577D1] scale-110 shadow-[#0577D1]/30 ring-4 ring-[#0577D1]/20"
                        : "bg-white/95 dark:bg-slate-950/95 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#0577D1] hover:text-[#0577D1]"
                    }`}
                    title={node.name}
                  >
                    {node.shortLabel}
                  </button>
                );
              })}

              {/* Hint badge */}
              <div className="absolute bottom-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                Click formula nodes to explore concepts
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
