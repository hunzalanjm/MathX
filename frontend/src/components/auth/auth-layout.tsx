"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, CheckCircle2 } from "lucide-react";
import { MathXLogo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

const FEATURE_POINTS = [
  "High-precision numerical & symbolic calculator",
  "Interactive 2D & 3D mathematical graphing",
  "Analytical step-by-step problem solver",
  "Multivariable volume & integration laboratory",
];

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-surface-dark transition-colors duration-200 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-brand-200/20 dark:bg-brand-900/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-brand-300/15 dark:bg-brand-950/20 rounded-full blur-3xl pointer-events-none" />

      {/* Top Auth Navigation Bar */}
      <header className="w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <MathXLogo size="md" />
            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0577D1] dark:hover:text-brand-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/"
              className="sm:hidden inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0577D1] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center py-10 sm:py-16 px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Platform Showcase (visible on lg screens) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between space-y-8 pr-4">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 dark:bg-brand-950/60 text-[#0577D1] dark:text-brand-300 text-xs font-semibold uppercase tracking-wider border border-brand-200/70 dark:border-brand-800/60">
                <Sparkles className="w-3.5 h-3.5" />
                Mathematical Computing
              </div>

              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
                Mathematics, Visualized. <br />
                <span className="text-[#0577D1]">Solved.</span> Explored.
              </h2>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Connect your workspace to run high-precision calculations, plot dynamic 3D surfaces, and explore verified solutions all in one place.
              </p>
            </div>

            {/* Feature bullets */}
            <div className="space-y-3 pt-2">
              {FEATURE_POINTS.map((point, index) => (
                <div key={index} className="flex items-start gap-2.5">
                  <div className="mt-0.5 w-4 h-4 rounded-full bg-brand-50 dark:bg-brand-950 text-[#0577D1] flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#0577D1]" />
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                    {point}
                  </span>
                </div>
              ))}
            </div>

            {/* Subtle Mathematical Quote Card */}
            <div className="p-4 rounded-2xl bg-white/70 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 backdrop-blur-sm shadow-sm">
              <p className="text-xs italic text-slate-500 dark:text-slate-400">
                &ldquo;Pure mathematics is, in its way, the poetry of logical ideas.&rdquo;
              </p>
              <span className="block mt-2 text-[11px] font-mono font-semibold text-[#0577D1]">
                Albert Einstein
              </span>
            </div>
          </div>

          {/* Right Column: Auth Card */}
          <div className="lg:col-span-7 w-full max-w-xl mx-auto">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-200/40 dark:shadow-none">
              {/* Heading */}
              <div className="mb-8 text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {title}
                </h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {subtitle}
                </p>
              </div>

              {/* Form Content */}
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
