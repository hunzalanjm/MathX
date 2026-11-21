"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Calculator,
  LineChart,
  Brain,
  Box,
  LogIn,
  UserPlus,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export type ModuleIconType =
  | "calculator"
  | "graphing"
  | "solver"
  | "volume-lab"
  | "login"
  | "register";

interface ModulePlaceholderProps {
  name: string;
  badge: string;
  description: string;
  iconType: ModuleIconType;
}

const ICON_MAP = {
  calculator: Calculator,
  graphing: LineChart,
  solver: Brain,
  "volume-lab": Box,
  login: LogIn,
  register: UserPlus,
};

export function ModulePlaceholder({
  name,
  badge,
  description,
  iconType,
}: ModulePlaceholderProps) {
  const IconComponent = ICON_MAP[iconType] || Calculator;

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-surface-dark text-slate-900 dark:text-white">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl w-full text-center p-8 sm:p-12 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          {/* Module Icon Container */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl bg-brand-50 dark:bg-brand-950/70 border-2 border-brand-200 dark:border-brand-800 text-[#0577D1] flex items-center justify-center shadow-md">
            <IconComponent className="w-8 h-8 sm:w-10 sm:h-10 text-[#0577D1]" />
          </div>

          {/* Module Name & Status */}
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>Workspace Under Development</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {name}
            </h1>
            <p className="mt-2 text-xs font-mono uppercase tracking-wider text-[#0577D1] dark:text-brand-400 font-semibold">
              {badge}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-md mx-auto">
            {description}
          </p>

          <p className="text-xs text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-800">
            The full mathematical engine and interactive controls for {name} will
            be introduced in subsequent development phases.
          </p>

          {/* Action buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0577D1] hover:bg-[#0465b5] active:bg-[#045293] rounded-xl shadow-md shadow-[#0577D1]/20 transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to Landing Page
            </Link>

            <a
              href="/#modules"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-all duration-200"
            >
              Other Modules
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
