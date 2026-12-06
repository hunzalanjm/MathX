"use client";

import dynamic from "next/dynamic";
import React, { FormEvent, KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, Check, Eye, EyeOff, Grid2X2, LineChart, Plus, RotateCcw, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useTheme } from "@/components/theme-provider";
import { plotEquations, type AngleMode, type GraphItem, type GraphResponse } from "@/lib/math-api";

const PlotlyGraph = dynamic(() => import("./plotly-graph"), {
  ssr: false,
  loading: () => <div className="flex h-[390px] items-center justify-center text-sm text-slate-500 sm:h-[510px]">Loading interactive graph…</div>,
});

type Equation = { id: string; expression: string; color: string; visible: boolean };
type Example = { expression: string; label: string };
type ExampleCategory = { name: string; examples: Example[] };

const COLORS = ["#0577D1", "#e35d6a", "#0e9f6e", "#8b5cf6", "#e88923", "#0891b2", "#c026d3", "#65a30d"];
const EXAMPLE_CATEGORIES: ExampleCategory[] = [
  { name: "Arithmetic & Linear", examples: [{ label: "Line", expression: "y = x" }, { label: "Slope and intercept", expression: "y = 2x + 3" }] },
  { name: "Quadratic", examples: [{ label: "Parabola", expression: "y = x^2" }, { label: "Two roots", expression: "y = x^2 - 4" }] },
  { name: "Polynomial", examples: [{ label: "Cubic", expression: "y = x^3" }, { label: "Quartic", expression: "y = x^4 - 3x^2" }] },
  { name: "Trigonometric", examples: [{ label: "Sine", expression: "y = sin(x)" }, { label: "Cosine", expression: "y = cos(x)" }, { label: "Tangent", expression: "y = tan(x)" }] },
  { name: "Exponential", examples: [{ label: "Natural exponential", expression: "y = e^x" }, { label: "Scaled exponential", expression: "y = 2^x" }] },
  { name: "Logarithmic", examples: [{ label: "Base 10", expression: "y = log(x)" }, { label: "Natural log", expression: "y = ln(x)" }] },
  { name: "Circle", examples: [{ label: "Circle", expression: "x^2 + y^2 = 25" }] },
  { name: "Ellipse", examples: [{ label: "Ellipse", expression: "x^2/9 + y^2/4 = 1" }] },
  { name: "Parabola", examples: [{ label: "Sideways parabola", expression: "y^2 = 4x" }] },
  { name: "Hyperbola", examples: [{ label: "Hyperbola", expression: "x^2 - y^2 = 1" }] },
  { name: "Parametric", examples: [{ label: "Unit circle", expression: "x(t) = cos(t); y(t) = sin(t)" }] },
  { name: "Polar", examples: [{ label: "Three-petal rose", expression: "r = 2*sin(3*theta)" }] },
  { name: "3D Surfaces", examples: [{ label: "Paraboloid", expression: "z = x^2 + y^2" }, { label: "Saddle", expression: "z = x^2 - y^2" }, { label: "Wave surface", expression: "z = sin(x)*cos(y)" }, { label: "Radial root", expression: "z = sqrt(x^2+y^2)" }] },
];
const ALL_EXAMPLES = EXAMPLE_CATEGORIES.flatMap((category) => category.examples);
const SHORTCUTS = ["x", "y", "z", "t", "^2", "^", "sqrt(", "(", ")", "pi", "sin(", "cos(", "tan(", "log(", "ln(", "abs(", "*", "/"];
const DEFAULT_PARAMETERS: Record<string, number> = { a: 1, b: 1, c: 0, k: 1, m: 1, n: 1, p: 1, q: 1 };

function summarizeAnalysis(graph: GraphItem): string[] {
  if (!graph.analysis) return [];
  const analysis = graph.analysis;
  const lines: string[] = [];
  if (typeof analysis.kind === "string") lines.push(analysis.kind);
  const roots = analysis.roots;
  if (Array.isArray(roots) && roots.length) {
    const values = roots.map((root) => {
      if (!root || typeof root !== "object") return "";
      const entry = root as { exact?: string | null; value?: number; approximate?: boolean };
      return entry.exact ? entry.exact : `${entry.value ?? ""} (approx.)`;
    }).filter(Boolean);
    if (values.length) lines.push(`Roots: ${values.join(", ")}`);
  }
  const yIntercept = analysis.y_intercept as { exact?: string; approximate?: string | null } | undefined;
  if (yIntercept) lines.push(`Y-intercept: ${yIntercept.exact}${yIntercept.approximate && yIntercept.approximate !== yIntercept.exact ? ` ≈ ${yIntercept.approximate}` : ""}`);
  const extrema = analysis.sampled_range as { min?: number; max?: number } | undefined;
  if (extrema) lines.push(`Sampled range: ${extrema.min} to ${extrema.max} (approx.)`);
  const zRange = analysis.sampled_z_range as { min?: number; max?: number } | null | undefined;
  if (zRange) lines.push(`Sampled z: ${zRange.min} to ${zRange.max} (approx.)`);
  return lines;
}

export function GraphingWorkspace() {
  const { theme } = useTheme();
  const [equations, setEquations] = useState<Equation[]>([
    { id: "initial-parabola", expression: "y = x^2", color: COLORS[0], visible: true },
  ]);
  const [draft, setDraft] = useState("");
  const [response, setResponse] = useState<GraphResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("radians");
  const [viewMode, setViewMode] = useState<"auto" | "2d" | "3d">("auto");
  const [domain, setDomain] = useState({ xMin: "-10", xMax: "10", yMin: "-10", yMax: "10" });
  const [parameters, setParameters] = useState<Record<string, number>>(DEFAULT_PARAMETERS);
  const [cameraRevision, setCameraRevision] = useState(0);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestGenerationRef = useRef(0);
  const apiGraphs = response?.graphs ?? [];
  const visibleGraphs = apiGraphs.filter((graph) => equations.find((equation) => equation.id === graph.id)?.visible && !graph.error);
  const activeParameters = Array.from(new Set(apiGraphs.flatMap((graph) => graph.parameters ?? []))).sort();
  const has3d = visibleGraphs.some((graph) => graph.graph_type === "surface_3d" || graph.graph_type === "parametric_3d");
  const graphMode = viewMode === "auto" ? (has3d ? "3d" : "2d") : viewMode;
  const displayedGraphs = visibleGraphs.filter((graph) => graphMode === "3d"
    ? ["surface_3d", "parametric_3d"].includes(graph.graph_type)
    : !["surface_3d", "parametric_3d"].includes(graph.graph_type));
  const inputSuggestions = useMemo(() => {
    const query = draft.trim().toLowerCase().replace(/^([xyzr]\s*=\s*)/, "");
    if (!query) return [];
    return ALL_EXAMPLES.filter((example) => example.expression.toLowerCase().includes(query) || example.label.toLowerCase().includes(query)).slice(0, 6);
  }, [draft]);

  useEffect(() => {
    const values = Object.values(domain).map(Number);
    if (!values.every(Number.isFinite) || Number(domain.xMin) >= Number(domain.xMax) || Number(domain.yMin) >= Number(domain.yMax)) {
      setIsLoading(false);
      setError("Each minimum must be less than its maximum.");
      return;
    }
    const controller = new AbortController();
    const requestGeneration = ++requestGenerationRef.current;
    const validEquations = equations.filter((equation) => equation.expression.trim());
    if (!validEquations.length) {
      setResponse(null);
      setIsLoading(false);
      setError(null);
      return () => controller.abort();
    }
    setIsLoading(true);
    setError(null);
    const timer = window.setTimeout(() => {
      void plotEquations(validEquations.map(({ id, expression, color }) => ({ id, expression, color })), {
        x_min: Number(domain.xMin), x_max: Number(domain.xMax),
        y_min: Number(domain.yMin), y_max: Number(domain.yMax),
        angle_mode: angleMode, parameters,
      }, controller.signal).then((result) => {
        if (requestGeneration === requestGenerationRef.current) setResponse(result);
      }).catch((plotError) => {
        if (requestGeneration !== requestGenerationRef.current) return;
        if (plotError instanceof DOMException && plotError.name === "AbortError") return;
        setError(plotError instanceof Error ? plotError.message : "The graph could not be updated.");
      }).finally(() => {
        if (!controller.signal.aborted && requestGeneration === requestGenerationRef.current) setIsLoading(false);
      });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      if (requestGeneration === requestGenerationRef.current) requestGenerationRef.current += 1;
    };
  }, [angleMode, domain, equations, parameters]);

  const addEquation = (expression: string) => {
    const trimmed = expression.trim();
    if (!trimmed) return;
    const id = `equation-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setEquations((items) => [...items, { id, expression: trimmed, color: COLORS[items.length % COLORS.length], visible: true }].slice(-8));
    setDraft("");
    setSuggestionIndex(0);
  };

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const selected = inputSuggestions[suggestionIndex];
    addEquation(selected && selected.expression.toLowerCase() === draft.trim().toLowerCase() ? selected.expression : draft);
  };

  const selectSuggestion = (expression: string) => {
    addEquation(expression);
    setSuggestionIndex(0);
  };

  const insertShortcut = (shortcut: string) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? draft.length;
    const end = input?.selectionEnd ?? draft.length;
    const next = `${draft.slice(0, start)}${shortcut}${draft.slice(end)}`;
    setDraft(next);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(start + shortcut.length, start + shortcut.length);
    });
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && inputSuggestions.length) {
      event.preventDefault();
      setSuggestionIndex((index) => (index + 1) % inputSuggestions.length);
    } else if (event.key === "ArrowUp" && inputSuggestions.length) {
      event.preventDefault();
      setSuggestionIndex((index) => (index - 1 + inputSuggestions.length) % inputSuggestions.length);
    } else if (event.key === "Enter" && inputSuggestions.length && suggestionIndex < inputSuggestions.length) {
      const suggestion = inputSuggestions[suggestionIndex];
      if (suggestion) {
        event.preventDefault();
        selectSuggestion(suggestion.expression);
      }
    } else if (event.key === "Escape") {
      setDraft("");
    }
  };

  const updateEquation = (id: string, patch: Partial<Equation>) => {
    setEquations((items) => items.map((equation) => equation.id === id ? { ...equation, ...patch } : equation));
  };

  const resetGraph = () => {
    setDomain({ xMin: "-10", xMax: "10", yMin: "-10", yMax: "10" });
    setParameters(DEFAULT_PARAMETERS);
    setCameraRevision((revision) => revision + 1);
  };

  const panelClass = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5";
  const dark = theme === "dark";

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-surface-dark dark:text-white">
      <Navbar />
      <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link href="/#modules" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-[#0577D1] dark:text-slate-400"><ArrowLeft className="h-3.5 w-3.5" />All modules</Link>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0577D1] dark:text-brand-400">2D &amp; 3D mathematical visualization</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl"><LineChart className="h-6 w-6 text-[#0577D1]" />Graphing Engine</h1>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" aria-label="Graph view mode">
            {[{ id: "auto", label: "Auto" }, { id: "2d", label: "2D" }, { id: "3d", label: "3D" }].map((mode) => <button key={mode.id} type="button" onClick={() => setViewMode(mode.id as typeof viewMode)} aria-pressed={viewMode === mode.id} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${viewMode === mode.id ? "bg-[#0577D1] text-white" : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>{mode.label}</button>)}
          </div>
        </div>

        <div className="grid items-start gap-4 xl:grid-cols-12 xl:gap-5">
          <aside className="space-y-4 xl:col-span-4">
            <section className={panelClass} aria-labelledby="equation-input-heading">
              <div className="mb-3 flex items-center justify-between"><h2 id="equation-input-heading" className="text-sm font-semibold">Equation input</h2><span className="rounded-md bg-brand-50 px-2 py-1 text-[10px] font-mono text-[#0577D1] dark:bg-brand-950/50 dark:text-brand-300">up to 8 curves</span></div>
              <form onSubmit={handleAdd} className="relative">
                <div className="relative">
                  <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto h-4 w-4 text-slate-400" />
                  <input ref={inputRef} value={draft} onChange={(event) => { setDraft(event.target.value); setSuggestionIndex(0); }} onKeyDown={handleInputKeyDown} autoComplete="off" spellCheck={false} role="combobox" aria-autocomplete="list" aria-expanded={inputSuggestions.length > 0} aria-controls="equation-suggestions" placeholder="e.g. y = sin(x) or z = x^2 + y^2" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 font-mono text-sm outline-none transition focus:border-[#0577D1] focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-brand-950/60" />
                </div>
                {inputSuggestions.length > 0 && <ul id="equation-suggestions" role="listbox" className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">{inputSuggestions.map((suggestion, index) => <li key={suggestion.expression} role="option" aria-selected={index === suggestionIndex}><button type="button" onClick={() => selectSuggestion(suggestion.expression)} className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs hover:bg-brand-50 dark:hover:bg-slate-800 ${index === suggestionIndex ? "bg-brand-50 dark:bg-slate-800" : ""}`}><span className="font-mono text-slate-700 dark:text-slate-200">{suggestion.expression}</span><span className="text-slate-400">{suggestion.label}</span></button></li>)}</ul>}
                <button type="submit" disabled={!draft.trim() || equations.length >= 8} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0577D1] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0465b5] disabled:cursor-not-allowed disabled:opacity-50"><Plus className="h-4 w-4" />Add &amp; plot equation</button>
              </form>

              <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Math shortcuts</p>
                <div className="flex flex-wrap gap-1.5">{SHORTCUTS.map((shortcut) => <button key={shortcut} type="button" onClick={() => insertShortcut(shortcut)} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-[11px] text-slate-600 transition hover:border-[#0577D1]/40 hover:text-[#0577D1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">{shortcut}</button>)}</div>
              </div>
            </section>

            <section className={panelClass} aria-labelledby="equation-list-heading">
              <h2 id="equation-list-heading" className="mb-3 text-sm font-semibold">Equations <span className="ml-1 text-xs font-normal text-slate-400">({equations.length}/8)</span></h2>
              <ul className="space-y-2">{equations.map((equation) => {
                const graph = apiGraphs.find((item) => item.id === equation.id);
                return <li key={equation.id} className="rounded-xl border border-slate-100 p-2.5 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <input aria-label="Equation color" type="color" value={equation.color} onChange={(event) => updateEquation(equation.id, { color: event.target.value })} className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0" />
                    <input aria-label="Equation" value={equation.expression} onChange={(event) => updateEquation(equation.id, { expression: event.target.value })} className="min-w-0 flex-1 rounded-lg bg-slate-50 px-2 py-2 font-mono text-xs text-slate-700 outline-none focus:ring-1 focus:ring-[#0577D1] dark:bg-slate-950 dark:text-slate-200" />
                    <button type="button" onClick={() => updateEquation(equation.id, { visible: !equation.visible })} aria-label={equation.visible ? "Hide equation" : "Show equation"} aria-pressed={equation.visible} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">{equation.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                    <button type="button" onClick={() => setEquations((items) => items.filter((item) => item.id !== equation.id))} aria-label="Remove equation" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"><X className="h-4 w-4" /></button>
                  </div>
                  {graph?.graph_type && !graph.error && <p className="ml-9 mt-1 text-[10px] font-medium uppercase tracking-wide text-slate-400">{graph.graph_type.replaceAll("_", " ")}</p>}
                  {graph?.error && <p role="alert" className="ml-9 mt-1 text-xs text-red-600 dark:text-red-400">{graph.error}</p>}
                </li>;
              })}</ul>
            </section>

            <details className={panelClass}>
              <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-[#0577D1]" />Examples by category</summary>
              <div className="mt-3 max-h-[410px] space-y-3 overflow-auto pr-1">{EXAMPLE_CATEGORIES.map((category) => <div key={category.name}>
                <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{category.name}</h3>
                <div className="flex flex-wrap gap-1.5">{category.examples.map((example) => <button key={example.expression} type="button" disabled={equations.length >= 8} onClick={() => addEquation(example.expression)} title={`Add ${example.label}`} className="rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-[10px] text-slate-600 transition hover:border-[#0577D1]/40 hover:text-[#0577D1] disabled:opacity-40 dark:border-slate-700 dark:text-slate-300">{example.expression}</button>)}</div>
              </div>)}</div>
            </details>
          </aside>

          <div className="space-y-4 xl:col-span-8">
            <section className={`${panelClass} overflow-hidden p-0`} aria-labelledby="graph-display-heading">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800 sm:px-5">
                <div><h2 id="graph-display-heading" className="flex items-center gap-2 text-sm font-semibold"><Grid2X2 className="h-4 w-4 text-[#0577D1]" />Interactive graph</h2><p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Drag to pan · scroll to zoom{graphMode === "3d" ? " · drag to rotate" : ""}</p></div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">Angle <select value={angleMode} onChange={(event) => setAngleMode(event.target.value as AngleMode)} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"><option value="radians">Rad</option><option value="degrees">Deg</option></select></label>
                  <button type="button" onClick={resetGraph} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"><RotateCcw className="h-3.5 w-3.5" />Reset</button>
                </div>
              </div>
              {isLoading && <div className="h-0.5 animate-pulse bg-[#0577D1]" />}
              {error && <div role="alert" className="mx-4 mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">{error}</div>}
              <div className="p-1 sm:p-2">
                {displayedGraphs.length ? <PlotlyGraph graphs={displayedGraphs} mode={graphMode} dark={dark} resetRevision={cameraRevision} xRange={[Number(domain.xMin), Number(domain.xMax)]} yRange={[Number(domain.yMin), Number(domain.yMax)]} /> : <div className="flex h-[390px] flex-col items-center justify-center gap-2 text-center sm:h-[510px]"><Activity className="h-8 w-8 text-slate-300 dark:text-slate-700" /><p className="text-sm font-medium text-slate-600 dark:text-slate-300">{apiGraphs.some((graph) => graph.graph_type === "surface_3d" || graph.graph_type === "parametric_3d") && graphMode === "2d" ? "No 2D equations in this view." : "Enter a supported equation to graph it."}</p><p className="text-xs text-slate-400">Try a preset or enter an equation above.</p></div>}
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800 sm:grid-cols-4">
                {[{ label: "x min", key: "xMin" }, { label: "x max", key: "xMax" }, { label: "y min", key: "yMin" }, { label: "y max", key: "yMax" }].map(({ label, key }) => <label key={key} className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}<input type="number" step="1" value={domain[key as keyof typeof domain]} onChange={(event) => setDomain((current) => ({ ...current, [key]: event.target.value }))} className="min-w-0 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 font-mono text-xs text-slate-700 outline-none focus:border-[#0577D1] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200" /></label>)}
              </div>
            </section>

            <section className={`${panelClass} grid gap-5 md:grid-cols-2`}>
              <div>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="h-4 w-4 text-[#0577D1]" />Parameters</h2>
                {activeParameters.length ? <div className="space-y-3">{activeParameters.map((name) => <label key={name} className="grid grid-cols-[25px_1fr_42px] items-center gap-2 text-xs text-slate-600 dark:text-slate-300"><span className="font-mono font-semibold">{name}</span><input type="range" min="-5" max="5" step="0.1" value={parameters[name] ?? DEFAULT_PARAMETERS[name] ?? 1} onChange={(event) => setParameters((current) => ({ ...current, [name]: Number(event.target.value) }))} className="w-full accent-[#0577D1]" /><span className="text-right font-mono">{(parameters[name] ?? DEFAULT_PARAMETERS[name] ?? 1).toFixed(1)}</span></label>)}</div> : <p className="text-xs text-slate-500 dark:text-slate-400">Use parameters such as a, b, or c in a formula to reveal controls. For example: y = ax² + bx + c.</p>}
              </div>
              <div>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Check className="h-4 w-4 text-[#0577D1]" />Graph analysis</h2>
                {visibleGraphs.length ? <div className="max-h-44 space-y-2 overflow-auto">{visibleGraphs.map((graph) => <div key={graph.id} className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-950"><p className="truncate font-mono text-[11px] font-medium" style={{ color: graph.color }}>{graph.expression}</p><ul className="mt-1 space-y-0.5 text-[11px] text-slate-600 dark:text-slate-400">{summarizeAnalysis(graph).map((line, index) => <li key={`${graph.id}-${index}`}>{line}</li>)}</ul></div>)}</div> : <p className="text-xs text-slate-500 dark:text-slate-400">Analysis appears after an equation is graphed. Numerical ranges and critical points are labeled approximate.</p>}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
