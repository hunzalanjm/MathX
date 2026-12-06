"use client";

import { useMemo } from "react";
import katex from "katex";

type MathNotationProps = {
  latex: string;
  display?: boolean;
  className?: string;
};

export function MathNotation({ latex, display = false, className = "" }: MathNotationProps) {
  const html = useMemo(() => katex.renderToString(latex, {
    throwOnError: false,
    output: "htmlAndMathml",
    displayMode: display,
    strict: "warn",
  }), [latex, display]);

  return display
    ? <div className={`math-notation-display max-w-full overflow-x-auto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
    : <span className={`math-notation-inline ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
