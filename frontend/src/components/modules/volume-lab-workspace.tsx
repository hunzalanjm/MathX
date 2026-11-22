"use client";

import dynamic from "next/dynamic";
import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import katex from "katex";
import { ArrowLeft, Box, Check, Copy, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useTheme } from "@/components/theme-provider";
import { calculateVolume, type CoordinateMethod, type VolumeResponse, type VolumeSolid } from "@/lib/math-api";

const VolumePlot = dynamic(() => import("./volume-plot"), { ssr: false, loading: () => <div className="flex h-[360px] items-center justify-center text-sm text-slate-500 sm:h-[460px]">Loading 3D surface…</div> });

const SOLIDS: Array<{ id: VolumeSolid; label: string; detail: string }> = [
  { id: "sphere", label: "Sphere", detail: "Radius and full spherical region" },
  { id: "cone", label: "Cone", detail: "Base radius and perpendicular height" },
  { id: "ice_cream_cone", label: "Ice-cream cone", detail: "Cone plus a matching-base spherical cap" },
];

function renderMath(latex: string) {
  return katex.renderToString(latex || "", { throwOnError: false, output: "htmlAndMathml" });
}

export function VolumeLabWorkspace() {
  const { theme } = useTheme();
  const [solid, setSolid] = useState<VolumeSolid>("sphere");
  const [method, setMethod] = useState<CoordinateMethod>("spherical");
  const [radius, setRadius] = useState("2");
  const [height, setHeight] = useState("4");
  const [capHeight, setCapHeight] = useState("2");
  const [result, setResult] = useState<VolumeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [resetRevision, setResetRevision] = useState(0);
  const exactHtml = useMemo(() => result ? renderMath(result.latex) : "", [result]);
  const integralHtml = useMemo(() => result ? renderMath(result.integral_latex) : "", [result]);
  const panel = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5";
  const inputClass = "mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0577D1] focus:ring-2 focus:ring-[#0577D1]/15 dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  const changeSolid = (next: VolumeSolid) => {
    setSolid(next);
    setResult(null);
    setError(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const radiusNumber = Number(radius);
    const heightNumber = Number(height);
    const capNumber = Number(capHeight);
    if (!Number.isFinite(radiusNumber) || radiusNumber <= 0 || (solid !== "sphere" && (!Number.isFinite(heightNumber) || heightNumber <= 0)) || (solid === "ice_cream_cone" && (!Number.isFinite(capNumber) || capNumber <= 0))) {
      setError("Enter finite positive dimensions for the selected solid.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      setResult(await calculateVolume({ solid, method, radius: radiusNumber, ...(solid !== "sphere" ? { height: heightNumber } : {}), ...(solid === "ice_cream_cone" ? { cap_height: capNumber } : {}) }));
      setNotice(null);
    } catch (calculateError) {
      setError(calculateError instanceof Error ? calculateError.message : "The triple integral could not be evaluated.");
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.exact);
      setNotice("Exact volume copied.");
    } catch {
      setNotice("Clipboard access is unavailable in this browser.");
    }
  };

  const resetView = () => setResetRevision((revision) => revision + 1);

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-surface-dark">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
        <Link href="/#modules" className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#0577D1] dark:text-slate-400"><ArrowLeft className="h-4 w-4" />All modules</Link>
        <div className="mb-7 flex flex-wrap items-start justify-between gap-4"><div><div className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-[#0577D1]"><Box className="h-4 w-4" />Volume Lab <span className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700 dark:bg-brand-950 dark:text-brand-300">Triple integration</span></div><h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">Explore a solid by integration</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">Choose a supported solid and coordinate system to calculate its volume, inspect the bounds, and rotate its 3D surface model.</p></div><span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">Sphere · Cone · Ice-cream cone</span></div>

        <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
          <div className="space-y-5">
            <section className={panel}><h2 className="mb-3 font-bold text-slate-900 dark:text-white">1. Select a solid</h2><div className="space-y-2">{SOLIDS.map((item) => <button key={item.id} type="button" onClick={() => changeSolid(item.id)} aria-pressed={solid === item.id} className={`w-full rounded-xl border px-3 py-3 text-left transition ${solid === item.id ? "border-[#0577D1] bg-brand-50/70 dark:bg-brand-950/40" : "border-slate-200 hover:border-brand-300 dark:border-slate-700"}`}><span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">{item.label}</span><span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">{item.detail}</span></button>)}</div>
              <form onSubmit={submit} className="mt-5 space-y-3"><h3 className="font-bold text-slate-900 dark:text-white">2. Dimensions</h3><label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">{solid === "sphere" ? "Sphere radius (R)" : "Base radius (r)"}<input type="number" min="0.001" max="1000" step="any" value={radius} onChange={(event) => { setRadius(event.target.value); setResult(null); }} className={inputClass} /></label>{solid !== "sphere" && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Cone height (h)<input type="number" min="0.001" max="1000" step="any" value={height} onChange={(event) => { setHeight(event.target.value); setResult(null); }} className={inputClass} /></label>}{solid === "ice_cream_cone" && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Scoop cap height (t)<input type="number" min="0.001" max="1000" step="any" value={capHeight} onChange={(event) => { setCapHeight(event.target.value); setResult(null); }} className={inputClass} /><span className="mt-1 block font-normal text-slate-500">Scoop sphere radius is derived so its base matches the cone.</span></label>}
                <h3 className="pt-1 font-bold text-slate-900 dark:text-white">3. Integration coordinates</h3><div className="grid grid-cols-2 gap-2">{(["cartesian", "spherical"] as const).map((option) => <button key={option} type="button" onClick={() => { setMethod(option); setResult(null); }} aria-pressed={method === option} className={`rounded-xl border px-3 py-2 text-sm font-semibold capitalize ${method === option ? "border-[#0577D1] bg-[#0577D1] text-white" : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"}`}>{option}</button>)}</div>
                <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#0577D1] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0465b5] disabled:opacity-60">{loading ? "Integrating…" : "Calculate volume"}</button>
              </form>
              {error && <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
            </section>
            {result && <section className={panel}><h2 className="mb-3 font-bold text-slate-900 dark:text-white">Integration region</h2><p className="text-sm text-slate-600 dark:text-slate-300">{result.region}</p><p className="mt-2 text-xs text-slate-500">{result.bounds_source} · Integration order (inner to outer): <span className="font-mono">{result.integration_order}</span></p><div className="mt-3 space-y-2">{result.bounds.map((bound, index) => <p key={index} className="rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{bound}</p>)}</div><p className="mt-3 text-xs text-slate-500">Volume element: <span className="font-mono">{result.volume_element}</span></p>{method === "spherical" && <p className="mt-1 text-xs text-slate-500">Jacobian: <span className="font-mono">{result.jacobian}</span></p>}</section>}
          </div>

          <div className="space-y-5">
            <section className={`${panel} overflow-hidden`}><div className="mb-2 flex items-center justify-between"><div><h2 className="font-bold text-slate-900 dark:text-white">Interactive 3D surface</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Drag to rotate · scroll to zoom · pan with the mode bar</p></div><button type="button" onClick={resetView} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Reset 3D view"><RotateCcw className="h-4 w-4" /></button></div>{result ? <><VolumePlot result={result} dark={theme === "dark"} resetRevision={resetRevision} /><p className="text-xs text-slate-500 dark:text-slate-400">Surface boundary model of the selected region. Use the integration region and bounds alongside the surface.</p></> : <div className="flex h-[360px] items-center justify-center rounded-xl bg-slate-50 text-center text-sm text-slate-500 dark:bg-slate-950 sm:h-[460px]">Calculate a supported solid to render its dimension-matched surface.</div>}</section>

            <section className={panel} aria-live="polite"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-bold text-slate-900 dark:text-white">Integral and result</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Calculated by the backend using the selected coordinate bounds.</p></div>{result && <button type="button" onClick={() => void copy()} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Copy exact volume"><Copy className="h-4 w-4" /></button>}</div>{!result && <div className="flex min-h-32 items-center justify-center text-sm text-slate-500">Volume, integral steps and verification will appear here.</div>}{result && <><div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 dark:border-brand-900 dark:bg-brand-950/30"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-300"><Check className="h-4 w-4" />Exact volume</div><div className="mt-2 overflow-x-auto text-2xl text-slate-900 dark:text-white" dangerouslySetInnerHTML={{ __html: exactHtml }} /><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">≈ {result.approximate}</p><p className="mt-1 font-mono text-xs text-slate-500">Formula check: {result.formula}</p></div><div className="mt-4 grid gap-4 md:grid-cols-2"><div><h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Integration steps</h3><ol className="space-y-2">{result.integral_steps.map((step, index) => <li key={step} className="flex gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300"><span className="font-semibold text-brand-600">{index + 1}.</span>{step}</li>)}</ol><div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300"><span dangerouslySetInnerHTML={{ __html: integralHtml }} /> <span className="font-mono text-xs">· {result.jacobian}</span></div></div><div><h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Verification</h3><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900/60 dark:bg-emerald-950/20"><p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">{result.verification.checked ? result.verification.status : "Not performed"}</p><p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{result.verification.method}</p><p className="mt-2 font-mono text-xs text-slate-700 dark:text-slate-300">{result.verification.formula_exact}</p></div></div></div><div className="mt-4 rounded-xl border border-slate-200 p-3 dark:border-slate-700"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold text-slate-900 dark:text-white">Coordinate-method comparison</h3><span className={`text-xs font-semibold ${result.coordinate_comparison.checked && result.coordinate_comparison.matches ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}`}>{result.coordinate_comparison.checked && result.coordinate_comparison.matches ? "Methods agree" : "Comparison unavailable"}</span></div><div className="mt-2 grid gap-2 text-xs text-slate-600 dark:text-slate-300 sm:grid-cols-2"><p>Cartesian: <span className="font-mono">{result.coordinate_comparison.cartesian_exact}</span></p><p>Spherical: <span className="font-mono">{result.coordinate_comparison.spherical_exact}</span></p></div><p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{result.coordinate_comparison.method}</p></div>{notice && <p aria-live="polite" className="mt-3 text-xs text-slate-500">{notice}</p>}</>}</section>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
