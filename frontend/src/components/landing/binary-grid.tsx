"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "@/components/theme-provider";

interface BinaryGridProps {
  className?: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
}

export function BinaryGrid({ className }: BinaryGridProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { theme } = useTheme();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    const cellSize = 30; // Pixel size per binary character cell

    let digits: Uint8Array = new Uint8Array(0);
    let heat: Float32Array = new Float32Array(0);
    let lastFlipTime: Float32Array = new Float32Array(0);

    const ripples: Ripple[] = [];
    let mouse = { x: -1000, y: -1000, active: false };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth;
      height = parent.clientHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      const totalCells = cols * rows;

      const oldDigits = digits;
      digits = new Uint8Array(totalCells);
      heat = new Float32Array(totalCells);
      lastFlipTime = new Float32Array(totalCells);

      for (let i = 0; i < totalCells; i++) {
        digits[i] = oldDigits[i] !== undefined ? oldDigits[i] : Math.random() > 0.5 ? 1 : 0;
        heat[i] = 0;
      }
    };

    resize();
    window.addEventListener("resize", resize);

    // Mouse tracking
    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
      mouse.x = -1000;
      mouse.y = -1000;
    };

    // Click wave interaction
    const handleClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      ripples.push({
        x,
        y,
        radius: 0,
        maxRadius: Math.max(width, height) * 0.75,
        speed: prefersReducedMotion ? 12 : 8,
        strength: 1.0,
      });

      // Immediate flip around click point
      const c = Math.floor(x / cellSize);
      const r = Math.floor(y / cellSize);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nc = c + dx;
          const nr = r + dy;
          if (nc >= 0 && nc < cols && nr >= 0 && nr < rows) {
            const idx = nr * cols + nc;
            digits[idx] = digits[idx] === 1 ? 0 : 1;
            heat[idx] = 1.0;
          }
        }
      }
      if (prefersReducedMotion) requestAnimationFrame(render);
    };

    const container: HTMLElement = containerRef.current || canvas;
    const onMouseMove = (e: Event) => handlePointerMove(e as MouseEvent);
    const onMouseLeave = () => handlePointerLeave();
    const onClick = (e: Event) => handleClick(e as MouseEvent);

    container.addEventListener("mousemove", onMouseMove, { passive: true });
    container.addEventListener("mouseleave", onMouseLeave, { passive: true });
    container.addEventListener("click", onClick);

    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (time: number) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      ctx.clearRect(0, 0, width, height);

      const isDark = document.documentElement.classList.contains("dark");
      const defaultDigitAlpha = isDark ? 0.16 : 0.22;
      const font = `600 ${Math.floor(cellSize * 0.52)}px "JetBrains Mono", Consolas, monospace`;
      ctx.font = font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const ripple = ripples[i];
        ripple.radius += ripple.speed * 60 * dt;
        ripple.strength *= 0.96;

        if (ripple.radius > ripple.maxRadius || ripple.strength < 0.05) {
          ripples.splice(i, 1);
        }
      }

      const mouseInfluenceRadius = 110;
      const mouseCol = Math.floor(mouse.x / cellSize);
      const mouseRow = Math.floor(mouse.y / cellSize);
      const colRange = Math.ceil(mouseInfluenceRadius / cellSize);

      // Apply mouse influence
      if (mouse.active) {
        const minC = Math.max(0, mouseCol - colRange);
        const maxC = Math.min(cols - 1, mouseCol + colRange);
        const minR = Math.max(0, mouseRow - colRange);
        const maxR = Math.min(rows - 1, mouseRow + colRange);

        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const cx = c * cellSize + cellSize / 2;
            const cy = r * cellSize + cellSize / 2;
            const dist = Math.hypot(cx - mouse.x, cy - mouse.y);
            if (dist < mouseInfluenceRadius) {
              const idx = r * cols + c;
              const intensity = (1 - dist / mouseInfluenceRadius) ** 1.5;
              heat[idx] = Math.max(heat[idx], intensity);

              // Interactive flip probability when hovered
              if (!prefersReducedMotion && Math.random() < 0.035 && time - lastFlipTime[idx] > 200) {
                digits[idx] = digits[idx] === 1 ? 0 : 1;
                lastFlipTime[idx] = time;
              }
            }
          }
        }
      }

      // Process ripples
      for (const ripple of ripples) {
        const minC = Math.max(0, Math.floor((ripple.x - ripple.radius - 30) / cellSize));
        const maxC = Math.min(cols - 1, Math.ceil((ripple.x + ripple.radius + 30) / cellSize));
        const minR = Math.max(0, Math.floor((ripple.y - ripple.radius - 30) / cellSize));
        const maxR = Math.min(rows - 1, Math.ceil((ripple.y + ripple.radius + 30) / cellSize));

        for (let r = minR; r <= maxR; r++) {
          for (let c = minC; c <= maxC; c++) {
            const cx = c * cellSize + cellSize / 2;
            const cy = r * cellSize + cellSize / 2;
            const dist = Math.hypot(cx - ripple.x, cy - ripple.y);
            const ringDist = Math.abs(dist - ripple.radius);

            if (ringDist < 25) {
              const idx = r * cols + c;
              const waveIntensity = (1 - ringDist / 25) * ripple.strength;
              heat[idx] = Math.max(heat[idx], waveIntensity);
              if (!prefersReducedMotion && Math.random() < 0.12 && time - lastFlipTime[idx] > 100) {
                digits[idx] = digits[idx] === 1 ? 0 : 1;
                lastFlipTime[idx] = time;
              }
            }
          }
        }
      }

      // Draw digits
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const currentHeat = heat[idx];

          // Slowly decay heat
          if (currentHeat > 0) {
            heat[idx] = Math.max(0, currentHeat - 1.8 * dt);
          }

          // Occasional ambient flip for living digital effect
          if (!prefersReducedMotion && Math.random() < 0.00015) {
            digits[idx] = digits[idx] === 1 ? 0 : 1;
          }

          const cx = c * cellSize + cellSize / 2;
          const cy = r * cellSize + cellSize / 2;
          const char = digits[idx] === 1 ? "1" : "0";

          if (currentHeat > 0.02) {
            // Active MathX blue (#0577D1) interpolated
            const alpha = Math.min(0.95, defaultDigitAlpha + currentHeat * 0.78);
            ctx.fillStyle = `rgba(5, 119, 209, ${alpha})`;
            if (currentHeat > 0.4) {
              ctx.shadowColor = "rgba(5, 119, 209, 0.4)";
              ctx.shadowBlur = 6;
            } else {
              ctx.shadowBlur = 0;
            }
          } else {
            // Default subtle gray
            ctx.shadowBlur = 0;
            ctx.fillStyle = isDark
              ? `rgba(148, 163, 184, ${defaultDigitAlpha})`
              : `rgba(100, 116, 139, ${defaultDigitAlpha})`;
          }

          ctx.fillText(char, cx, cy);
        }
      }

      if (!prefersReducedMotion) animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      container.removeEventListener("mousemove", onMouseMove);
      container.removeEventListener("mouseleave", onMouseLeave);
      container.removeEventListener("click", onClick);
    };
  }, [prefersReducedMotion, theme]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden cursor-crosshair select-none ${className || ""}`}
      style={{ touchAction: "manipulation" }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      {/* Subtle radial vignette gradient to blend edges smoothly into the background */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-transparent to-white dark:to-surface-dark opacity-90" />
      <div className="absolute inset-0 pointer-events-none [background:radial-gradient(ellipse_at_center,_transparent_40%,_rgba(255,255,255,0.7)_100%)] dark:[background:radial-gradient(ellipse_at_center,_transparent_40%,_rgba(11,15,23,0.75)_100%)]" />
    </div>
  );
}
