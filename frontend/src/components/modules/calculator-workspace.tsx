"use client";

import React, { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calculator, Clock3, Delete, History, RotateCcw, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { calculate, type AngleMode, type CalculationResult } from "@/lib/math-api";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { MathNotation } from "@/components/math-notation";

type HistoryItem = { id: string; expression: string; result: CalculationResult; time: string };
type KeyAction = { label: string; insert?: string; action?: "clear" | "delete" | "calculate"; className?: string };

const operations: KeyAction[] = [
  { label: "±", insert: "-" }, { label: "%", insert: "percent(" },
  { label: "(", insert: "(" }, { label: ")", insert: ")" },
  { label: "x²", insert: "**2" }, { label: "x³", insert: "**3" },
  { label: "√", insert: "sqrt(" }, { label: "∛", insert: "cbrt(" },
  { label: "1/x", insert: "1/(" }, { label: "n!", insert: "factorial(" },
  { label: "mod", insert: "mod(" }, { label: "nCr", insert: "ncr(" },
  { label: "nPr", insert: "npr(" }, { label: "|x|", insert: "abs(" },
  { label: "eˣ", insert: "exp(" }, { label: "÷", insert: "/" },
];

const scientific: KeyAction[] = [
  { label: "π", insert: "pi" }, { label: "e", insert: "e" },
  { label: "sin", insert: "sin(" }, { label: "cos", insert: "cos(" },
  { label: "tan", insert: "tan(" }, { label: "asin", insert: "asin(" },
  { label: "acos", insert: "acos(" }, { label: "atan", insert: "atan(" },
  { label: "sinh", insert: "sinh(" }, { label: "cosh", insert: "cosh(" },
  { label: "tanh", insert: "tanh(" }, { label: "log", insert: "log(" },
  { label: "ln", insert: "ln(" }, { label: "root", insert: "root(" },
  { label: "×", insert: "*" }, { label: "−", insert: "-" },
];

const numericKeys: KeyAction[] = [
  { label: "AC", action: "clear", className: "text-red-600 dark:text-red-400" },
  { label: "DEL", action: "delete", className: "text-amber-600 dark:text-amber-400" },
  { label: "(", insert: "(" }, { label: ")", insert: ")" },
  { label: "7", insert: "7" }, { label: "8", insert: "8" }, { label: "9", insert: "9" }, { label: "÷", insert: "/" },
  { label: "4", insert: "4" }, { label: "5", insert: "5" }, { label: "6", insert: "6" }, { label: "×", insert: "*" },
  { label: "1", insert: "1" }, { label: "2", insert: "2" }, { label: "3", insert: "3" }, { label: "−", insert: "-" },
  { label: "0", insert: "0", className: "col-span-2" }, { label: ".", insert: "." }, { label: "+", insert: "+" },
  { label: "=", action: "calculate", className: "col-span-4 !bg-[#0577D1] !text-white hover:!bg-[#0465b5]" },
];

function KeyButton({ keyAction, onClick }: { keyAction: KeyAction; onClick: (action: KeyAction) => void }) {
  return (
    <button type="button" onClick={() => onClick(keyAction)} className={`min-h-11 rounded-xl border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#0577D1]/40 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0577D1] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${keyAction.className || ""}`} aria-label={keyAction.label === "DEL" ? "Delete previous character" : keyAction.label === "AC" ? "Clear expression" : keyAction.label}>
      {keyAction.label === "DEL" ? <Delete className="mx-auto h-4 w-4" /> : keyAction.label}
    </button>
  );
}

export function CalculatorWorkspace() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("radians");
  const [isCalculating, setIsCalculating] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [historyNotice, setHistoryNotice] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const calculatingRef = useRef(false);
  const currentUserIdRef = useRef<string | null>(null);
  const loadGenerationRef = useRef(0);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setHistoryLoading(false);
      return;
    }

    const loadForUser = async (nextUser: User | null) => {
      const nextUserId = nextUser?.id ?? null;
      if (currentUserIdRef.current !== nextUserId) {
        currentUserIdRef.current = nextUserId;
        setHistory([]);
        setHistoryError(null);
      }
      setUser(nextUser);
      const generation = ++loadGenerationRef.current;
      if (!nextUserId) {
        setHistoryLoading(false);
        return;
      }
      setHistoryLoading(true);
      const { data, error: fetchError } = await supabase
        .from("calculation_history")
        .select("id, expression, result, result_latex, approximate, calculator_mode, created_at")
        .eq("user_id", nextUserId)
        .order("created_at", { ascending: false })
        .limit(30);
      if (generation !== loadGenerationRef.current || currentUserIdRef.current !== nextUserId) return;
      if (fetchError) {
        setHistoryError("Saved history could not be loaded. Check that the history migration has been applied.");
      } else {
        setHistory((data ?? []).map((row) => ({
          id: row.id,
          expression: row.expression,
          result: { expression: row.expression, exact: row.result, approximate: row.approximate, latex: row.result_latex || row.result },
          time: new Date(row.created_at).toLocaleTimeString(),
        })));
        setHistoryError(null);
      }
      setHistoryLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED" && session?.user.id === currentUserIdRef.current) return;
      // Defer Supabase queries until the auth callback has returned.
      queueMicrotask(() => { void loadForUser(session?.user ?? null); });
    });
    return () => {
      loadGenerationRef.current += 1;
      subscription.unsubscribe();
    };
  }, []);

  const insert = (value: string) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? expression.length;
    const end = input?.selectionEnd ?? expression.length;
    const updated = `${expression.slice(0, start)}${value}${expression.slice(end)}`;
    setExpression(updated);
    setResult(null);
    setError(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.setSelectionRange(start + value.length, start + value.length);
    });
  };

  const wrap = (functionName: string, suffix = ")") => {
    const input = inputRef.current;
    const selectedStart = input?.selectionStart ?? 0;
    const selectedEnd = input?.selectionEnd ?? 0;
    const hasSelection = selectedEnd > selectedStart;
    const start = hasSelection ? selectedStart : 0;
    const end = hasSelection ? selectedEnd : expression.length;
    const selected = hasSelection ? expression.slice(start, end) : expression;
    const replacement = selected ? `${functionName}(${selected}${suffix}` : `${functionName}(`;
    const updated = `${expression.slice(0, start)}${replacement}${expression.slice(end)}`;
    setExpression(updated);
    setResult(null);
    setError(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      const cursor = selected ? start + replacement.length : start + replacement.length;
      inputRef.current?.setSelectionRange(cursor, cursor);
    });
  };

  const clear = () => {
    setExpression("");
    setResult(null);
    setError(null);
    inputRef.current?.focus();
  };

  const deletePrevious = () => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? expression.length;
    const end = input?.selectionEnd ?? expression.length;
    if (start !== end) {
      setExpression(`${expression.slice(0, start)}${expression.slice(end)}`);
      requestAnimationFrame(() => inputRef.current?.setSelectionRange(start, start));
    } else if (start > 0) {
      setExpression(`${expression.slice(0, start - 1)}${expression.slice(end)}`);
      requestAnimationFrame(() => inputRef.current?.setSelectionRange(start - 1, start - 1));
    }
    setResult(null);
    setError(null);
  };

  const submit = async (event?: FormEvent) => {
    event?.preventDefault();
    if (calculatingRef.current) return;
    const query = expression.trim();
    if (!query) {
      setError("Enter an expression to calculate.");
      return;
    }
    calculatingRef.current = true;
    const calculationUserId = currentUserIdRef.current;
    setIsCalculating(true);
    setError(null);
    try {
      const calculated = await calculate(query, angleMode);
      setResult(calculated);
      const supabase = getSupabaseBrowserClient();
      const userId = currentUserIdRef.current;
      if (supabase && userId && userId === calculationUserId) {
        const { data, error: saveError } = await supabase.from("calculation_history").insert({
          user_id: userId,
          expression: query,
          result: calculated.exact,
          result_latex: calculated.latex,
          approximate: calculated.approximate,
          calculator_mode: angleMode,
        }).select("id, created_at").single();
        if (saveError) {
          setHistoryError("This result was calculated, but could not be saved to your account history.");
          setHistoryNotice(null);
        } else if (currentUserIdRef.current === userId && data) {
          setHistory((items) => [{ id: data.id, expression: query, result: calculated, time: new Date(data.created_at).toLocaleTimeString() }, ...items].slice(0, 30));
          setHistoryError(null);
          setHistoryNotice(null);
        }
      } else {
        setHistoryNotice("Sign in to save calculations to your account history.");
      }
    } catch (calculationError) {
      setResult(null);
      setError(calculationError instanceof Error ? calculationError.message : "The calculation could not be completed.");
    } finally {
      calculatingRef.current = false;
      setIsCalculating(false);
    }
  };

  const runKey = (keyAction: KeyAction) => {
    if (keyAction.action === "clear") return clear();
    if (keyAction.action === "delete") return deletePrevious();
    if (keyAction.action === "calculate") return void submit();
    if (!keyAction.insert) return;
    if (keyAction.label === "x²") return wrap("", ")**2");
    if (keyAction.label === "x³") return wrap("", ")**3");
    if (keyAction.label === "√") return wrap("sqrt");
    if (keyAction.label === "∛") return wrap("cbrt");
    if (keyAction.label === "%") return wrap("percent");
    if (keyAction.label === "1/x") return wrap("1/");
    if (keyAction.label === "n!") return wrap("factorial");
    if (keyAction.label === "|x|") return wrap("abs");
    if (keyAction.label === "eˣ") return wrap("exp");
    insert(keyAction.insert);
  };

  const onExpressionKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === "=") {
      event.preventDefault();
      void submit();
    } else if (event.key === "Escape") {
      clear();
    }
  };

  const panelClass = "rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5";
  const operationPanel = <div className="grid grid-cols-4 gap-2">{operations.map((key) => <KeyButton key={key.label} keyAction={key} onClick={runKey} />)}</div>;
  const sciencePanel = <div className="grid grid-cols-4 gap-2">{scientific.map((key) => <KeyButton key={key.label} keyAction={key} onClick={runKey} />)}</div>;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-surface-dark dark:text-white">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <Link href="/#modules" className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-[#0577D1] dark:text-slate-400"><ArrowLeft className="h-3.5 w-3.5" />All modules</Link>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#0577D1] dark:text-brand-400">Scientific &amp; numerical computing</p>
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl"><Calculator className="h-6 w-6 text-[#0577D1]" />Calculator</h1>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">Angle mode
            <select value={angleMode} onChange={(event) => setAngleMode(event.target.value as AngleMode)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#0577D1] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <option value="radians">Radians</option><option value="degrees">Degrees</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
          <section className={`hidden lg:block lg:col-span-3 ${panelClass}`} aria-label="Mathematical operations">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Operations</h2>{operationPanel}
          </section>

          <section className={`lg:col-span-6 ${panelClass}`} aria-label="Calculator">
            <form onSubmit={submit}>
              <label htmlFor="calculator-expression" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Expression</label>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-4 dark:border-slate-700 dark:bg-slate-950 sm:px-4">
                <input ref={inputRef} id="calculator-expression" value={expression} onChange={(event) => { setExpression(event.target.value); setResult(null); setError(null); }} onKeyDown={onExpressionKeyDown} autoComplete="off" spellCheck={false} placeholder="Try 2 * (3 + 4) or sin(pi / 2)" className="w-full border-0 bg-transparent text-right font-mono text-lg text-slate-700 outline-none placeholder:text-sm placeholder:text-slate-400 dark:text-slate-200 sm:text-xl" aria-describedby={error ? "calculator-error" : undefined} />
                <div className="mt-3 min-h-12 border-t border-slate-200 pt-3 text-right dark:border-slate-800" aria-live="polite">
                  {isCalculating ? <span className="text-sm text-slate-500">Calculating…</span> : result ? <>
                    <MathNotation latex={result.latex} display className="overflow-x-auto text-2xl font-semibold text-slate-900 dark:text-white" />
                    {result.approximate && result.approximate !== result.exact && <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">≈ {result.approximate}</p>}
                    <p className="mt-1 break-all font-mono text-[11px] text-slate-500 dark:text-slate-500">Exact: {result.exact}</p>
                  </> : <span className="text-sm text-slate-400 dark:text-slate-600">Result appears here</span>}
                </div>
              </div>
              {error && <p id="calculator-error" role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p>}

              <details className="mt-4 rounded-xl border border-slate-200 p-3 lg:hidden dark:border-slate-700">
                <summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200">Mathematical operations</summary><div className="mt-3">{operationPanel}</div>
              </details>
              <div className="mt-4 grid grid-cols-4 gap-2" aria-label="Numeric keypad">
                {numericKeys.map((key, index) => <KeyButton key={`${key.label}-${index}`} keyAction={key} onClick={runKey} />)}
              </div>
              <details className="mt-4 rounded-xl border border-slate-200 p-3 lg:hidden dark:border-slate-700">
                <summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200">Scientific functions</summary><div className="mt-3">{sciencePanel}</div>
              </details>
            </form>
          </section>

          <section className={`hidden lg:block lg:col-span-3 ${panelClass}`} aria-label="Scientific functions">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Scientific</h2>{sciencePanel}
          </section>
        </div>

        <section className={`mt-5 ${panelClass}`} aria-labelledby="calculation-history-heading">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 id="calculation-history-heading" className="flex items-center gap-2 text-sm font-semibold"><History className="h-4 w-4 text-[#0577D1]" />Calculation history</h2>
            <div className="flex items-center gap-2">
              {historyNotice && <span role="status" className="text-xs text-slate-500 dark:text-slate-400">{historyNotice}</span>}
              {user && history.length > 0 && <button type="button" onClick={async () => {
                const supabase = getSupabaseBrowserClient();
                const userId = currentUserIdRef.current;
                if (!supabase || !userId) return;
                const { error: deleteError } = await supabase.from("calculation_history").delete().eq("user_id", userId);
                if (deleteError) setHistoryError("History could not be cleared. Please try again.");
                else { setHistory([]); setHistoryError(null); setHistoryNotice("History cleared."); }
              }} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"><Trash2 className="h-3.5 w-3.5" />Clear history</button>}
            </div>
          </div>
          {historyError && <p role="alert" className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">{historyError}</p>}
          {historyLoading ? <p role="status" className="py-3 text-xs text-slate-500">Loading saved history…</p> : history.length ? <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{history.map((item) => <li key={item.id}>
            <button type="button" onClick={() => { setExpression(item.expression); setResult(item.result); setError(null); inputRef.current?.focus(); }} className="group flex w-full items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-left transition hover:border-[#0577D1]/30 hover:bg-brand-50/50 dark:border-slate-800 dark:hover:bg-slate-800/60">
              <span className="min-w-0"><span className="block truncate font-mono text-xs text-slate-700 dark:text-slate-200">{item.expression}</span><span className="mt-1 block truncate font-mono text-xs font-semibold text-[#0577D1]">= {item.result.approximate || item.result.exact}</span></span>
              <span className="flex shrink-0 items-center gap-1 text-[10px] text-slate-400"><Clock3 className="h-3 w-3" />{item.time}</span>
            </button>
          </li>)}</ul> : <p className="flex items-center gap-2 py-3 text-xs text-slate-500 dark:text-slate-400"><RotateCcw className="h-3.5 w-3.5" />{user ? "Your saved calculations will appear here." : "Sign in to save calculation history across sessions."}</p>}
        </section>
        <p className="mt-4 text-center text-[11px] text-slate-400 dark:text-slate-500">Supports arithmetic, trig functions, logarithms, roots, factorials and combinations. Factorial values are limited to 500.</p>
      </main>
      <Footer />
    </div>
  );
}
