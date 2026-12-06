"use client";

import { useEffect, useRef } from "react";
import Plotly from "plotly.js-dist-min";
import type { Config, Data, Layout } from "plotly.js-dist-min";
import type { VolumeResponse } from "@/lib/math-api";

export default function VolumePlot({ result, dark, resetRevision }: { result: VolumeResponse; dark: boolean; resetRevision: number }) {
  const container = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const axisColor = dark ? "#94a3b8" : "#64748b";
  const gridColor = dark ? "#263244" : "#e2e8f0";
  const background = dark ? "#0f1724" : "#ffffff";

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const currentGeneration = ++generation.current;
    let disposed = false;
    const data: Data[] = result.visualization.surfaces.map((surface) => ({
      type: "surface",
      name: surface.name,
      x: surface.x,
      y: surface.y,
      z: surface.z,
      colorscale: [[0, surface.color], [1, surface.color]],
      showscale: false,
      opacity: 0.84,
      hovertemplate: "x=%{x:.3f}<br>y=%{y:.3f}<br>z=%{z:.3f}<extra>%{fullData.name}</extra>",
    } as Data));
    const radius = result.dimensions.radius;
    const height = result.dimensions.height;
    const capHeight = result.dimensions.cap_height;
    const dimensionTrace = (name: string, x: number[], y: number[], z: number[], label: string): Data => ({
      type: "scatter3d", mode: "lines+text", name, x, y, z,
      line: { color: dark ? "#f8fafc" : "#334155", width: 4 },
      text: ["", label], textposition: "top center", showlegend: false, hoverinfo: "skip",
    } as Data);
    if (result.solid === "sphere") {
      data.push(dimensionTrace("Radius", [0, 0], [0, 0], [0, radius], `R = ${radius}`));
    } else if (height !== undefined) {
      data.push(dimensionTrace("Height", [0, 0], [0, 0], [0, height], `h = ${height}`));
      data.push(dimensionTrace("Radius", [0, radius], [0, 0], [0, 0], `r = ${radius}`));
      if (capHeight !== undefined) {
        const markerX = radius * 1.12;
        data.push(dimensionTrace("Cap height", [markerX, markerX], [0, 0], [height, height + capHeight], `t = ${capHeight}`));
      }
    }
    const layout: Partial<Layout> = {
      autosize: true,
      height: 460,
      margin: { l: 4, r: 4, t: 10, b: 4 },
      paper_bgcolor: background,
      plot_bgcolor: background,
      font: { color: axisColor, family: "Inter, system-ui, sans-serif", size: 11 },
      showlegend: result.visualization.surfaces.length > 1,
      legend: { orientation: "h", y: 1.02 },
      uirevision: resetRevision,
      scene: {
        aspectmode: "data",
        bgcolor: background,
        xaxis: { title: { text: "x" }, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
        yaxis: { title: { text: "y" }, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
        zaxis: { title: { text: "z" }, gridcolor: gridColor, zerolinecolor: axisColor, color: axisColor },
      },
    };
    const config: Partial<Config> = { responsive: true, displaylogo: false, scrollZoom: true, modeBarButtonsToRemove: ["lasso2d", "select2d"] };
    const observer = new ResizeObserver(() => { if (!disposed) void Plotly.Plots.resize(node); });
    void Plotly.react(node, data, layout, config).then(() => {
      if (!disposed && generation.current === currentGeneration) observer.observe(node);
    }).catch((error: unknown) => {
      if (!disposed && generation.current === currentGeneration) console.error("MathX volume rendering failed.", error);
    });
    return () => { disposed = true; observer.disconnect(); };
  }, [axisColor, background, gridColor, resetRevision, result]);

  useEffect(() => () => { if (container.current) Plotly.purge(container.current); }, []);

  return <div ref={container} className="h-[360px] w-full sm:h-[460px]" role="img" aria-label={`Interactive 3D surface model of ${result.solid.replaceAll("_", " ")}`} />;
}
