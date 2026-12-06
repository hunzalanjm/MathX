"use client";

import { useEffect, useMemo, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import type { Config, Data, Layout } from "plotly.js-dist-min";
import type { GraphItem } from "@/lib/math-api";

interface PlotlyGraphProps {
  graphs: GraphItem[];
  mode: "2d" | "3d";
  dark: boolean;
  resetRevision: number;
  xRange: [number, number];
  yRange: [number, number];
}

export default function PlotlyGraph({ graphs, mode, dark, resetRevision, xRange, yRange }: PlotlyGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const plotGenerationRef = useRef(0);
  const is3d = mode === "3d";
  const axisColor = dark ? "#94a3b8" : "#64748b";
  const gridColor = dark ? "#263244" : "#e2e8f0";
  const background = dark ? "#0f1724" : "#ffffff";

  const data = useMemo<Data[]>(() => graphs.filter((graph) => !graph.error).flatMap((graph) => {
    const common = { name: graph.expression, showlegend: true };
    if (graph.graph_type === "surface_3d" && is3d && Array.isArray(graph.z?.[0])) {
      const surfaceColor = graph.color;
      return [{ ...common, type: "surface", x: graph.x, y: graph.y, z: graph.z as number[][], showscale: false,
        colorscale: [[0, surfaceColor], [1, surfaceColor]], opacity: 0.92, hovertemplate: "x=%{x:.3f}<br>y=%{y:.3f}<br>z=%{z:.3f}<extra></extra>" } as Data];
    }
    if (graph.graph_type === "implicit_2d" && !is3d && Array.isArray(graph.z?.[0])) {
      return [{ ...common, type: "contour", x: graph.x, y: graph.y, z: graph.z as number[][],
        contours: { start: 0, end: 0, size: 1, coloring: "none", showlabels: false },
        line: { color: graph.color, width: 2.5 }, showscale: false, hoverinfo: "skip" } as Data];
    }
    if (["function_2d", "polar", "parametric_2d"].includes(graph.graph_type) && !is3d) {
      return [{ ...common, type: "scatter", mode: "lines", x: graph.x, y: graph.y,
        line: { color: graph.color, width: 2.5 }, connectgaps: false,
        hovertemplate: "x=%{x:.4g}<br>y=%{y:.4g}<extra></extra>" } as Data];
    }
    if (graph.graph_type === "parametric_3d" && is3d && Array.isArray(graph.z) && !Array.isArray(graph.z[0])) {
      return [{ ...common, type: "scatter3d", mode: "lines", x: graph.x, y: graph.y, z: graph.z as number[],
        line: { color: graph.color, width: 5 }, hovertemplate: "x=%{x:.3f}<br>y=%{y:.3f}<br>z=%{z:.3f}<extra></extra>" } as Data];
    }
    return [];
  }), [graphs, is3d]);

  const layout = useMemo<Partial<Layout>>(() => ({
    autosize: true,
    height: 510,
    margin: { l: 48, r: 24, t: 22, b: 44 },
    paper_bgcolor: background,
    plot_bgcolor: background,
    font: { color: axisColor, family: "Inter, system-ui, sans-serif", size: 11 },
    showlegend: graphs.filter((graph) => !graph.error).length > 1,
    legend: { orientation: "h", y: 1.05, x: 0 },
    hovermode: "closest",
    uirevision: `${mode}-${resetRevision}-${xRange.join(",")}-${yRange.join(",")}-${graphs.map((graph) => graph.id).join("-")}`,
    xaxis: { title: { text: "x" }, range: xRange, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor, automargin: true },
    yaxis: { title: { text: "y" }, range: is3d ? undefined : yRange, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor, automargin: true },
    scene: {
      bgcolor: background,
      aspectmode: "auto",
      xaxis: { title: { text: "x" }, range: xRange, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
      yaxis: { title: { text: "y" }, range: yRange, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
      zaxis: { title: { text: "z" }, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
    },
  }), [axisColor, background, graphs, gridColor, is3d, mode, resetRevision, xRange, yRange]);

  useEffect(() => {
    return () => {
      if (containerRef.current) Plotly.purge(containerRef.current);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const generation = ++plotGenerationRef.current;
    let disposed = false;
    let initialized = false;
    let resizeFrame: number | null = null;
    const initialRect = container.getBoundingClientRect();
    let lastWidth = initialRect.width;
    let lastHeight = initialRect.height;

    const config: Partial<Config> = {
      responsive: true,
      displaylogo: false,
      scrollZoom: true,
      modeBarButtonsToRemove: ["lasso2d", "select2d"],
    };

    const isDisplayedPlot = () => {
      if (disposed || generation !== plotGenerationRef.current || !container.isConnected ||
          !container.classList.contains("js-plotly-plot")) return false;
      const rect = container.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && container.getClientRects().length > 0;
    };

    const resizePlot = () => {
      if (!initialized || !isDisplayedPlot()) return;
      const rect = container.getBoundingClientRect();
      if (Math.abs(rect.width - lastWidth) < 1 && Math.abs(rect.height - lastHeight) < 1) return;
      lastWidth = rect.width;
      lastHeight = rect.height;
      if (resizeFrame !== null) return;

      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        if (!isDisplayedPlot()) return;
        const currentRect = container.getBoundingClientRect();
        if (currentRect.width <= 0 || currentRect.height <= 0) return;
        lastWidth = currentRect.width;
        lastHeight = currentRect.height;
        try {
          Plotly.Plots.resize(container);
        } catch (error) {
          if (!disposed && generation === plotGenerationRef.current) {
            console.error("MathX graph resize failed.", error);
          }
        }
      });
    };

    const observer = new ResizeObserver(() => resizePlot());
    void Plotly.react(container, data, layout, config)
      .then(() => {
        if (generation !== plotGenerationRef.current) return;
        if (disposed) {
          Plotly.purge(container);
          return;
        }
        initialized = container.classList.contains("js-plotly-plot");
        if (!initialized) return;
        observer.observe(container);
      })
      .catch((error: unknown) => {
        if (!disposed && generation === plotGenerationRef.current) {
          console.error("MathX graph rendering failed.", error);
        }
      });

    return () => {
      disposed = true;
      initialized = false;
      observer.disconnect();
      if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
    };
  }, [data, layout]);

  return <div ref={containerRef} className="h-[390px] w-full sm:h-[510px]" aria-label={`Interactive ${mode.toUpperCase()} mathematical graph`} role="img" />;
}
