"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";

export function CTASection() {
  return (
    <section className="py-20 sm:py-28 bg-white dark:bg-surface-dark relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-brand-900 via-[#0577D1] to-brand-700 dark:from-slate-900 dark:via-[#0577D1]/90 dark:to-slate-950 p-8 sm:p-14 lg:p-16 text-center text-white shadow-2xl overflow-hidden border border-brand-400/30">
          {/* Subtle mathematical watermark in background */}
          <div className="absolute -right-10 -bottom-10 opacity-10 select-none pointer-events-none text-[220px] font-serif font-black leading-none text-white">
            Σ
          </div>
          <div className="absolute -left-12 -top-12 opacity-10 select-none pointer-events-none text-[200px] font-serif font-black leading-none text-white">
            ∫
          </div>

          <div className="relative z-10 max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold uppercase tracking-wider shadow-sm">
              <Sparkles className="w-4 h-4 text-brand-200" />
              Unified Mathematics Workspace
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Ready to Explore Mathematics?
            </h2>

            <p className="text-base sm:text-lg lg:text-xl text-brand-100 max-w-2xl mx-auto leading-relaxed">
              Discover a unified workspace for calculations, mathematical
              solutions, graphs and interactive 3D exploration.
            </p>

            {/* Buttons */}
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#modules"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-[#0577D1] bg-white hover:bg-brand-50 active:bg-brand-100 rounded-xl shadow-lg transition-all duration-200 group"
              >
                <Compass className="w-4 h-4 text-[#0577D1]" />
                Explore Modules
              </a>

              <Link
                href="/register"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 text-base font-semibold text-white bg-brand-900/60 hover:bg-brand-950/80 border border-white/30 rounded-xl backdrop-blur-sm shadow-md transition-all duration-200 group"
              >
                Get Started
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
