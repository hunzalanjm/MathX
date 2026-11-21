"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Compass } from "lucide-react";
import { BinaryGrid } from "./binary-grid";

export function HeroSection() {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-5rem)] flex items-center justify-center overflow-hidden bg-white dark:bg-surface-dark border-b border-slate-200/60 dark:border-slate-800/60">
      {/* Interactive Binary Canvas Background */}
      <BinaryGrid />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
        {/* Subtle pill tag */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50/90 dark:bg-brand-950/50 border border-brand-200/70 dark:border-brand-800/60 text-[#0577D1] dark:text-brand-300 text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-sm backdrop-blur-sm">
          <Sparkles className="w-4 h-4 text-[#0577D1] animate-pulse-subtle" />
          <span>Interactive Mathematical Computing & Graphing System</span>
        </div>

        {/* Primary Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-4 sm:mb-6">
          Math<span className="text-[#0577D1]"> X</span>
        </h1>

        {/* Subtitle */}
        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-800 dark:text-slate-100 mb-6 max-w-3xl mx-auto leading-tight">
          Mathematics, Visualized. <br className="hidden sm:inline" />
          <span className="text-[#0577D1]">Solved.</span> Explored.
        </h2>

        {/* Description */}
        <p className="text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
          An interactive mathematical workspace to calculate, solve, graph and
          explore mathematical concepts together in one unified environment.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <a
            href="#about"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-[#0577D1] hover:bg-[#0465b5] active:bg-[#045293] rounded-xl shadow-lg shadow-[#0577D1]/25 hover:shadow-xl hover:shadow-[#0577D1]/35 transition-all duration-200 group"
          >
            Explore MathX
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>

          <a
            href="#modules"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-slate-700 dark:text-slate-200 bg-white/90 dark:bg-slate-900/90 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-300/80 dark:border-slate-700 rounded-xl shadow-sm hover:border-[#0577D1]/50 dark:hover:border-brand-500/50 transition-all duration-200 backdrop-blur-sm"
          >
            <Compass className="w-4 h-4 text-[#0577D1]" />
            Explore Modules
          </a>
        </div>

        {/* Category Features Tagline */}
        <div className="inline-flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-mono tracking-wide text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-slate-900/80 px-4 py-2 rounded-full border border-slate-200/80 dark:border-slate-800 backdrop-blur-sm shadow-sm">
          <span className="hover:text-[#0577D1] transition-colors">Calculations</span>
          <span className="text-slate-300 dark:text-slate-600 select-none">·</span>
          <span className="hover:text-[#0577D1] transition-colors">Graphs</span>
          <span className="text-slate-300 dark:text-slate-600 select-none">·</span>
          <span className="hover:text-[#0577D1] transition-colors">Solutions</span>
          <span className="text-slate-300 dark:text-slate-600 select-none">·</span>
          <span className="hover:text-[#0577D1] transition-colors font-semibold text-[#0577D1] dark:text-brand-400">
            3D Mathematics
          </span>
        </div>
      </div>
    </section>
  );
}
