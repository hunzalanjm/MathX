"use client";

import { useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import katex from "katex";
import { ArrowLeft, Brain, Check, Copy, RotateCcw, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { solveAlgebra, type AlgebraOperation, type SolverMode, type SolverResponse } from "@/lib/math-api";

const MODES: Array<{ id: SolverMode; label: string; hint: string }> = [
  { id: "linear", label: "Linear", hint: "Degree 1 equations" },
  { id: "quadratic", label: "Quadratic", hint: "Degree 2 equations" },
  { id: "polynomial", label: "Polynomial", hint: "Degrees 3–8" },
  { id: "algebra", label: "Algebra", hint: "Simplify, factor, expand, solve" },
];

const OPERATIONS: Array<{ id: AlgebraOperation; label: string }> = [
  { id: "simplify", label: "Simplify" }, { id: "factorize", label: "Factorize" },
  { id: "expand", label: "Expand" }, { id: "solve", label: "Solve equation" },
];

const EXAMPLES: Record<SolverMode, Record<string, string[]>> = {
  linear: { default: ["2x + 5 = 15", "3x - 9 = 0", "4x + 8 = 2x + 12"] },
  quadratic: { default: ["x^2 - 5x + 6 = 0", "x^2 - 9 = 0", "2x^2 - 7x + 3 = 0"] },
  polynomial: { default: ["x^3 - 8 = 0", "x^3 + x^2 - 6x = 0", "x^4 - 16 = 0"] },
  algebra: {
    simplify: ["2x + 3x", "(x^2 - 1)/(x - 1)", "sqrt(16) + 2"],
    factorize: ["x^2 - 5x + 6", "x^2 - 9", "x^3 - 8"],
    expand: ["(x + 2)^2", "(x + 3)(x - 4)", "(2x + 1)^3"],
    solve: ["2x + 5 = 15", "x^2 - 5x + 6 = 0", "3x = 12"],
    default: ["2x + 5 = 15"],
  },
};

function renderMath(latex: string) {
  return katex.renderToString(latex || "", { throwOnError: false, output: "htmlAndMathml" });
}

export function SolverWorkspace() {
  const [mode, setMode] = useState<SolverMode>("linear");
  const [operation, setOperation] = useState<AlgebraOperation>("simplify");
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<SolverResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const exampleKey = mode === "algebra" ? operation : "default";
  const examples = EXAMPLES[mode][exampleKey] ?? EXAMPLES[mode].default;
  const isExpressionOperation = mode === "algebra" && operation !== "solve";
  const resultMath = useMemo(() => result ? renderMath(result.result_latex) : "", [result]);

  const chooseMode = (nextMode: SolverMode) => {
    setMode(nextMode);
    setResult(null);
    setError(null);
  };

  const chooseOperation = (nextOperation: AlgebraOperation) => {
    setOperation(nextOperation);
    setResult(null);
    setError(null);
  };

  const insert = (value: string) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? expression.length;
    const end = input?.selectionEnd ?? expression.length;
    const updated = `${expression.slice(0, start)}${value}${expression.slice(end)}`;
    setExpression(updated);
    setResult(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(start + value.length, start + value.length);
    });
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!expression.trim()) {
      setError(isExpressionOperation ? "Enter an expression to continue." : "Enter an equation to solve.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const solved = await solveAlgebra(mode, expression.trim(), mode === "algebra" ? operation : undefined);
      setResult(solved);
      setNotice(null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "The algebra operation could not be completed.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      void submit();
    } else if (event.key === "Escape") {
      setExpression("");
      setResult(null);
      setError(null);
    }
  };

  const clear = () => {
    setExpression("");
    setResult(null);
    setError(null);
    setNotice(null);
    inputRef.current?.focus();
  };

  const copyText = async (value: string, what: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${what} copied.`);
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  };

  const panel = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5";
  const button = "rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0577D1]";

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-surface-dark">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <Link href="/#modules" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#0577D1] dark:text-slate-400"><ArrowLeft className="h-4 w-4" />All modules</Link>
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-[#0577D1]"><Brain className="h-4 w-4" />Math Solver <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-800 dark:bg-amber-950 dark:text-amber-300">Algebra</span></div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Solve with clear, verified steps</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">Choose a mode, enter an expression or equation, then review exact results, supported steps and backend verification.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300"><Sparkles className="h-3.5 w-3.5" />Calculus coming later</span>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {MODES.map((item) => <button key={item.id} type="button" onClick={() => chooseMode(item.id)} aria-pressed={mode === item.id} className={`rounded-xl border px-3 py-3 text-left transition ${mode === item.id ? "border-[#0577D1] bg-brand-50 text-brand-800 shadow-sm dark:bg-brand-950/50 dark:text-brand-200" : "border-slate-200 bg-white text-slate-700 hover:border-brand-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"}`}><span className="block text-sm font-semibold">{item.label}</span><span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">{item.hint}</span></button>)}
        </div>

        {mode === "algebra" && <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Algebra operation">{OPERATIONS.map((item) => <button key={item.id} type="button" onClick={() => chooseOperation(item.id)} aria-pressed={operation === item.id} className={`${button} ${operation === item.id ? "border-[#0577D1] bg-[#0577D1] text-white" : "border-slate-200 bg-white text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}`}>{item.label}</button>)}</div>}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          <section className={panel}>
            <div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-slate-900 dark:text-white">{isExpressionOperation ? "Expression" : "Equation"}</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Use ^ for powers and * for multiplication. Example suggestions are editable.</p></div><button type="button" onClick={clear} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Clear input"><RotateCcw className="h-4 w-4" /></button></div>
            <form onSubmit={submit}>
              <label htmlFor="solver-expression" className="sr-only">Mathematical expression or equation</label>
              <textarea id="solver-expression" ref={inputRef} value={expression} onChange={(event) => { setExpression(event.target.value); setResult(null); setError(null); }} onKeyDown={handleKeyDown} placeholder={isExpressionOperation ? "e.g. (x + 2)^2" : "e.g. 2x + 5 = 15"} rows={3} maxLength={300} className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 font-mono text-base text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0577D1] focus:ring-2 focus:ring-[#0577D1]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white" />
              <div className="mt-3 flex flex-wrap gap-2">{["x", "^2", "^", "(", ")", "sqrt(", "pi", "+", "−", "="].map((key) => <button key={key} type="button" onClick={() => insert(key === "−" ? "-" : key)} className={`${button} min-w-10 border-slate-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300`}>{key}</button>)}</div>
              <div className="mt-4 flex flex-wrap items-center gap-3"><button type="submit" disabled={loading} className="rounded-xl bg-[#0577D1] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0465b5] disabled:cursor-wait disabled:opacity-60">{loading ? "Working…" : isExpressionOperation ? "Calculate" : "Solve equation"}</button><span className="text-xs text-slate-500 dark:text-slate-400">Ctrl + Enter to submit</span></div>
            </form>
            {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
            <div className="mt-6"><h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Try an example</h3><div className="flex flex-wrap gap-2">{examples.map((item) => <button key={item} type="button" onClick={() => { setExpression(item); setResult(null); setError(null); }} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left font-mono text-xs text-slate-600 transition hover:border-brand-400 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-brand-300">{item}</button>)}</div></div>
            {notice && <p aria-live="polite" className="mt-3 text-xs text-slate-500 dark:text-slate-400">{notice}</p>}
          </section>

          <section className={`${panel} min-h-[280px]`} aria-live="polite">
            <div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-slate-900 dark:text-white">Result</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{result ? `${MODES.find((item) => item.id === result.mode)?.label}${result.operation ? ` · ${OPERATIONS.find((item) => item.id === result.operation)?.label}` : ""}` : "Your result and solution steps will appear here."}</p></div>{result && <div className="flex gap-1"><button type="button" onClick={() => void copyText(result.exact ?? result.approximate ?? result.status, "Result")} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Copy result"><Copy className="h-4 w-4" /></button><button type="button" onClick={() => void copyText(result.steps.map((step, index) => `${index + 1}. ${step.label}: ${step.expression} — ${step.explanation}`).join("\n"), "Steps")} className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">Copy steps</button></div>}</div>
            {!result && !loading && <div className="flex min-h-[210px] flex-col items-center justify-center text-center"><Brain className="mb-3 h-9 w-9 text-slate-300 dark:text-slate-700" /><p className="text-sm text-slate-500 dark:text-slate-400">Enter a supported algebra problem to begin.</p></div>}
            {loading && <div className="flex min-h-[210px] items-center justify-center text-sm text-slate-500">Solving with the MathX algebra engine…</div>}
            {result && <div>
              <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-900 dark:bg-brand-950/30"><div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300"><Check className="h-4 w-4" />{result.status.replaceAll("_", " ")}</div><div className="overflow-x-auto text-xl text-slate-900 dark:text-white" dangerouslySetInnerHTML={{ __html: resultMath }} />{result.approximate && result.approximate !== result.exact && <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">Approximate: <span className="font-mono">{result.approximate}</span></p>}</div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><p className="text-[11px] font-semibold uppercase text-slate-500">Variables</p><p className="mt-1 font-mono text-sm text-slate-800 dark:text-slate-200">{result.variables.join(", ") || "None"}</p></div><div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70"><p className="text-[11px] font-semibold uppercase text-slate-500">Verification</p><p className="mt-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">{result.verification.checked ? result.verification.status : "Not performed"}</p><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{result.verification.method}</p></div></div>
              <div className="mt-5"><h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">Solution steps</h3><ol className="space-y-3">{result.steps.map((step, index) => <li key={`${step.label}-${index}`} className="flex gap-3"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">{index + 1}</span><div><p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{step.label}</p><p className="mt-0.5 break-words font-mono text-sm text-[#0577D1]">{step.expression}</p><p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{step.explanation}</p></div></li>)}</ol>{!result.steps_available && <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">Detailed intermediate steps are unavailable for this equation form. The displayed roots and verification come from the solver.</p>}</div>
              {result.roots.length > 0 && <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">{result.roots.map((root, index) => <span key={index} className="mr-3">Root {index + 1}{root.multiplicity > 1 ? ` · multiplicity ${root.multiplicity}` : ""}: {root.verified ? "verified" : "verification incomplete"}</span>)}</div>}
            </div>}
          </section>
        </div>
      </section>
      <Footer />
    </main>
  );
}
