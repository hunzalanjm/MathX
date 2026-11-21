import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: "sm" | "md" | "lg";
}

export function MathXLogo({ className, iconOnly = false, size = "md" }: LogoProps) {
  const sizeClasses = {
    sm: "w-8 h-8 rounded-lg",
    md: "w-10 h-10 rounded-xl",
    lg: "w-12 h-12 rounded-2xl",
  };

  const symbolSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-7 h-7",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-xl transition-opacity",
        className
      )}
      aria-label="MathX Home"
    >
      <div
        className={cn(
          "bg-[#0577D1] shadow-sm shadow-[#0577D1]/25 flex items-center justify-center text-white flex-shrink-0 transition-transform group-hover:scale-105 duration-200 border border-white/20",
          sizeClasses[size]
        )}
      >
        {/* Elegant Mathematical Sigma (Σ) Vector with dynamic math styling */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn("text-white drop-shadow-sm", symbolSizes[size])}
        >
          {/* Mathematical summation sigma contour */}
          <path d="M19 4H5l7 8-7 8h14" />
        </svg>
      </div>

      {!iconOnly && (
        <span
          className={cn(
            "font-bold tracking-tight text-slate-900 dark:text-white select-none transition-colors",
            textSizes[size]
          )}
        >
          Math<span className="text-[#0577D1]">X</span>
        </span>
      )}
    </Link>
  );
}
