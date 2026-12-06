import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import "katex/dist/katex.min.css";
import { ThemeProvider } from "@/components/theme-provider";

export const metadata: Metadata = {
  title: "MathX — Interactive Mathematical Computing & Graphing System",
  description:
    "An interactive mathematical workspace to calculate, solve, graph and explore mathematical concepts in a unified environment.",
  keywords: [
    "mathematics",
    "graphing",
    "calculator",
    "3d math",
    "volume lab",
    "math solver",
    "scientific computing",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="scroll-smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const saved = localStorage.getItem('mathx-theme');
                  if (saved === 'dark') {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-white dark:bg-surface-dark text-slate-900 dark:text-slate-50 antialiased selection:bg-[#0577D1]/20 selection:text-[#0577D1]">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
