"use client";

import React from "react";
import Link from "next/link";
import { MathXLogo } from "./logo";
import { Github, Twitter, Disc as Discord, Linkedin } from "lucide-react";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Modules", href: "/#modules" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "Vision", href: "/#vision" },
  { label: "Contact", href: "/#footer" },
];

const MODULE_LINKS = [
  { label: "Calculator", href: "/calculator" },
  { label: "Graphing Engine", href: "/graphing" },
  { label: "Math Solver", href: "/solver" },
  { label: "Volume Lab", href: "/volume-lab" },
];

const SOCIAL_LINKS = [
  { name: "GitHub", icon: Github, href: "https://github.com/hunzalanjm", label: "GitHub" },
  { name: "Twitter", icon: Twitter, href: "#", label: "Twitter (Coming Soon)" },
  { name: "Discord", icon: Discord, href: "#", label: "Discord (Coming Soon)" },
  { name: "LinkedIn", icon: Linkedin, href: "#", label: "LinkedIn (Coming Soon)" },
];

export function Footer() {
  return (
    <footer
      id="footer"
      className="bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12">
          {/* Brand info (2 cols on large screens) */}
          <div className="lg:col-span-2 space-y-4">
            <MathXLogo size="md" />
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed">
              Interactive Mathematical Computing & Graphing System. Calculate,
              graph, solve, and analyze 3D mathematical concepts in one seamless
              environment.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-2 pt-2">
              {SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    aria-label={item.label}
                    title={item.label}
                    className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-[#0577D1] dark:hover:text-brand-400 hover:border-[#0577D1]/50 flex items-center justify-center transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="hover:text-[#0577D1] dark:hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Dedicated Module Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Modules
            </h4>
            <ul className="space-y-2 text-sm">
              {MODULE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="hover:text-[#0577D1] dark:hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact / Information */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <span className="text-slate-500 dark:text-slate-400">Status: Active Development</span>
              </li>
              <li>
                <span className="text-slate-500 dark:text-slate-400">Architecture: Next.js + React</span>
              </li>
              <li>
                <span className="text-slate-500 dark:text-slate-400">Graphics: WebGL & Three.js</span>
              </li>
              <li>
                <span className="text-slate-500 dark:text-slate-400">Version: 0.1.0 Preview</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© 2026 MathX. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="font-mono text-[#0577D1]">Mathematics, Visualized. Solved. Explored.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
