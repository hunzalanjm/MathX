"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { useTheme } from "@/components/theme-provider";
import { MathNotation } from "@/components/math-notation";
import { RotateCw, Maximize2, Sliders, Layers, Eye } from "lucide-react";

type SurfaceType = "ripple" | "saddle" | "wave" | "sombrero";

interface SurfaceOption {
  id: SurfaceType;
  label: string;
  formula: string;
}

const SURFACES: SurfaceOption[] = [
  { id: "ripple", label: "Sinc Ripple", formula: "z = \\sin(r) / (r + 0.5)" },
  { id: "saddle", label: "Hyperbolic Saddle", formula: "z = (x^2 - y^2) / 8" },
  { id: "wave", label: "Wave Interference", formula: "z = \\sin(x) \\cdot \\cos(y)" },
  { id: "sombrero", label: "Sombrero Gaussian", formula: "z = (2 - r^2) \\cdot e^{-r^2/12}" },
];

export function Interactive3DGraph() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  const [activeSurface, setActiveSurface] = useState<SurfaceType>("ripple");
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [amplitude, setAmplitude] = useState(1.2);
  const [showControls, setShowControls] = useState(false);

  // References to keep Three.js state mutable without triggering full component rerenders
  const threeRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    mesh: THREE.Mesh;
    wireMesh: THREE.LineSegments;
    gridHelper: THREE.GridHelper;
    axesGroup: THREE.Group;
    rotationGroup: THREE.Group;
    isDragging: boolean;
    previousMousePosition: { x: number; y: number };
    targetRotation: { x: number; y: number };
    currentRotation: { x: number; y: number };
    cameraDistance: number;
    targetDistance: number;
  } | null>(null);

  // Generate surface vertices and colors
  const updateGeometry = useCallback(
    (surfaceType: SurfaceType, amp: number) => {
      const state = threeRef.current;
      if (!state) return;

      const size = 8;
      const segments = 48;
      const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
      geometry.rotateX(-Math.PI / 2); // Orient on X-Z plane with Y as height

      const pos = geometry.attributes.position;
      const colors = new Float32Array(pos.count * 3);

      const colorLow = new THREE.Color(0x072543);
      const colorMid = new THREE.Color(0x0577d1); // MathX Blue
      const colorHigh = new THREE.Color(0x68b3f3); // Soft sky blue
      const tempColor = new THREE.Color();

      let minY = Infinity;
      let maxY = -Infinity;

      // Compute Y heights
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        let y = 0;
        const r = Math.sqrt(x * x + z * z);

        if (surfaceType === "ripple") {
          y = (Math.sin(r * 1.5) / (r * 0.7 + 0.6)) * 1.8 * amp;
        } else if (surfaceType === "saddle") {
          y = ((x * x - z * z) / 8) * 0.9 * amp;
        } else if (surfaceType === "wave") {
          y = Math.sin(x * 0.9) * Math.cos(z * 0.9) * 1.4 * amp;
        } else if (surfaceType === "sombrero") {
          y = (2 - (r * r) / 6) * Math.exp(-(r * r) / 10) * 1.8 * amp;
        }

        pos.setY(i, y);
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }

      pos.needsUpdate = true;
      geometry.computeVertexNormals();

      // Compute vertex colors along height gradient
      const range = Math.max(maxY - minY, 0.001);
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const t = (y - minY) / range;

        if (t < 0.5) {
          tempColor.lerpColors(colorLow, colorMid, t * 2);
        } else {
          tempColor.lerpColors(colorMid, colorHigh, (t - 0.5) * 2);
        }

        colors[i * 3] = tempColor.r;
        colors[i * 3 + 1] = tempColor.g;
        colors[i * 3 + 2] = tempColor.b;
      }

      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

      // Update solid mesh
      if (state.mesh) {
        state.mesh.geometry.dispose();
        state.mesh.geometry = geometry;
      }

      // Update wireframe mesh
      if (state.wireMesh) {
        state.wireMesh.geometry.dispose();
        const wireGeo = new THREE.WireframeGeometry(geometry);
        state.wireMesh.geometry = wireGeo;
      }
    },
    []
  );

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const cameraDistance = 14;
    camera.position.set(9, 8, 9);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    // Groups
    const rotationGroup = new THREE.Group();
    scene.add(rotationGroup);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(10, 15, 10);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x0577d1, 2, 20);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    // Grid floor
    const isDark = document.documentElement.classList.contains("dark");
    const gridColor1 = isDark ? 0x1e293b : 0xcfd8dc;
    const gridColor2 = isDark ? 0x0f172a : 0xe2e8f0;
    const gridHelper = new THREE.GridHelper(10, 10, gridColor1, gridColor2);
    gridHelper.position.y = -2.2;
    rotationGroup.add(gridHelper);

    // Axes with custom colors: X (Red), Y (Green, Height), Z (Blue)
    const axesGroup = new THREE.Group();
    const axisLen = 5.2;

    const createAxisLine = (start: THREE.Vector3, end: THREE.Vector3, colorHex: number) => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
      const lineMat = new THREE.LineBasicMaterial({ color: colorHex, linewidth: 2 });
      return new THREE.Line(lineGeo, lineMat);
    };

    axesGroup.add(createAxisLine(new THREE.Vector3(0, -2.2, 0), new THREE.Vector3(axisLen, -2.2, 0), 0xef4444)); // X - Red
    axesGroup.add(createAxisLine(new THREE.Vector3(0, -2.2, 0), new THREE.Vector3(0, axisLen - 2.2, 0), 0x22c55e)); // Y - Green (Up)
    axesGroup.add(createAxisLine(new THREE.Vector3(0, -2.2, 0), new THREE.Vector3(0, -2.2, axisLen), 0x0577d1)); // Z - Blue
    rotationGroup.add(axesGroup);

    // Initial Surface Meshes
    const initialGeo = new THREE.PlaneGeometry(8, 8, 48, 48);
    initialGeo.rotateX(-Math.PI / 2);

    const solidMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.35,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(initialGeo, solidMat);
    rotationGroup.add(mesh);

    const wireMat = new THREE.LineBasicMaterial({
      color: 0x0577d1,
      transparent: true,
      opacity: 0.45,
    });
    const wireGeo = new THREE.WireframeGeometry(initialGeo);
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    wireMesh.visible = false;
    rotationGroup.add(wireMesh);

    threeRef.current = {
      scene,
      camera,
      renderer,
      mesh,
      wireMesh,
      gridHelper,
      axesGroup,
      rotationGroup,
      isDragging: false,
      previousMousePosition: { x: 0, y: 0 },
      targetRotation: { x: 0.35, y: 0.75 },
      currentRotation: { x: 0.35, y: 0.75 },
      cameraDistance,
      targetDistance: cameraDistance,
    };

    // Build the initial surface
    updateGeometry(activeSurface, amplitude);

    // Event Handlers for Drag & Zoom
    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      const state = threeRef.current;
      if (!state) return;
      state.isDragging = true;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      state.previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      const state = threeRef.current;
      if (!state || !state.isDragging) return;

      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      const deltaX = clientX - state.previousMousePosition.x;
      const deltaY = clientY - state.previousMousePosition.y;

      state.targetRotation.y += deltaX * 0.008;
      state.targetRotation.x = Math.max(
        -Math.PI / 2.2,
        Math.min(Math.PI / 2.2, state.targetRotation.x + deltaY * 0.008)
      );

      state.previousMousePosition = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      const state = threeRef.current;
      if (state) state.isDragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const state = threeRef.current;
      if (!state) return;
      state.targetDistance = Math.max(7, Math.min(22, state.targetDistance + e.deltaY * 0.012));
    };

    canvas.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove);
    window.addEventListener("mouseup", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    canvas.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", onPointerUp);

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Animation Loop
    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (time: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const state = threeRef.current;
      if (!state) return;

      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // Auto rotation when idle
      if (autoRotate && !state.isDragging) {
        state.targetRotation.y += 0.25 * dt;
      }

      // Smooth interpolation (damping)
      state.currentRotation.x += (state.targetRotation.x - state.currentRotation.x) * 0.1;
      state.currentRotation.y += (state.targetRotation.y - state.currentRotation.y) * 0.1;

      state.rotationGroup.rotation.x = state.currentRotation.x;
      state.rotationGroup.rotation.y = state.currentRotation.y;

      // Smooth zoom interpolation
      state.cameraDistance += (state.targetDistance - state.cameraDistance) * 0.1;
      const r = state.cameraDistance;
      const camY = r * 0.55;
      const camXZ = Math.sqrt(Math.max(r * r - camY * camY, 1));
      state.camera.position.set(camXZ * 0.707, camY, camXZ * 0.707);
      state.camera.lookAt(0, 0, 0);

      state.renderer.render(state.scene, state.camera);
    };

    animate(performance.now());

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("mouseup", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("touchmove", onPointerMove);
      window.removeEventListener("touchend", onPointerUp);
      renderer.dispose();
      threeRef.current = null;
    };
  }, []);

  // Sync theme changes with grid colors
  useEffect(() => {
    const state = threeRef.current;
    if (!state) return;
    const isDark = theme === "dark";
    const grid1 = isDark ? 0x1e293b : 0xcfd8dc;
    const grid2 = isDark ? 0x0f172a : 0xe2e8f0;

    state.rotationGroup.remove(state.gridHelper);
    state.gridHelper.dispose();
    const newGrid = new THREE.GridHelper(10, 10, grid1, grid2);
    newGrid.position.y = -2.2;
    state.gridHelper = newGrid;
    state.rotationGroup.add(newGrid);
  }, [theme]);

  // Sync wireframe mode
  useEffect(() => {
    const state = threeRef.current;
    if (!state) return;
    state.mesh.visible = !wireframe;
    state.wireMesh.visible = wireframe;
  }, [wireframe]);

  // Sync surface changes
  const handleSurfaceChange = (surface: SurfaceType) => {
    setActiveSurface(surface);
    updateGeometry(surface, amplitude);
  };

  const handleAmplitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setAmplitude(val);
    updateGeometry(activeSurface, val);
  };

  const resetView = () => {
    const state = threeRef.current;
    if (!state) return;
    state.targetRotation = { x: 0.35, y: 0.75 };
    state.targetDistance = 14;
  };

  const currentFormula = SURFACES.find((s) => s.id === activeSurface)?.formula || "";

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[380px] sm:h-[440px] lg:h-[480px] rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 shadow-md group select-none"
    >
      {/* 3D Canvas */}
      <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Surface Header & Formula Badge */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="pointer-events-auto bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#0577D1] animate-pulse" />
            <span className="text-xs font-mono font-medium text-slate-800 dark:text-slate-200">
            <MathNotation latex={currentFormula} />
          </span>
        </div>

        {/* Quick action buttons */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-2 rounded-xl backdrop-blur-md border text-xs font-medium transition-colors ${
              autoRotate
                ? "bg-[#0577D1] text-white border-[#0577D1] shadow-sm"
                : "bg-white/80 dark:bg-slate-950/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
            title={autoRotate ? "Pause auto-rotation" : "Enable auto-rotation"}
            aria-label="Toggle auto-rotation"
          >
            <RotateCw className={`w-3.5 h-3.5 motion-reduce:animate-none ${autoRotate ? "animate-spin" : ""}`} style={{ animationDuration: "8s" }} />
          </button>

          <button
            onClick={resetView}
            className="p-2 rounded-xl bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Reset Camera View"
            aria-label="Reset Camera View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowControls(!showControls)}
            className={`p-2 rounded-xl backdrop-blur-md border text-xs font-medium transition-colors ${
              showControls
                ? "bg-[#0577D1] text-white border-[#0577D1]"
                : "bg-white/80 dark:bg-slate-950/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
            title="Graph Parameters"
            aria-label="Toggle graph controls"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Surface Selector Pills (Bottom Bar) */}
      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {SURFACES.map((surface) => (
            <button
              key={surface.id}
              onClick={() => handleSurfaceChange(surface.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                activeSurface === surface.id
                  ? "bg-[#0577D1] text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              {surface.label}
            </button>
          ))}
        </div>

        {/* Axis Color Key */}
        <div className="pointer-events-auto hidden sm:flex items-center gap-2.5 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />X
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500" />Y
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#0577D1]" />Z
          </span>
        </div>
      </div>

      {/* Floating Parameters Drawer */}
      {showControls && (
        <div className="absolute top-16 right-4 w-60 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xl space-y-3 pointer-events-auto z-20">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Graph Controls
            </span>
            <button
              onClick={() => setShowControls(false)}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              ✕
            </button>
          </div>

          {/* Wireframe toggle */}
          <div className="flex items-center justify-between">
            <label htmlFor="wireframe-toggle" className="text-xs text-slate-600 dark:text-slate-300">
              Wireframe Mode
            </label>
            <button
              id="wireframe-toggle"
              type="button"
              onClick={() => setWireframe(!wireframe)}
              className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors ${
                wireframe ? "bg-[#0577D1]" : "bg-slate-300 dark:bg-slate-700"
              }`}
            >
              <div
                className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                  wireframe ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Amplitude slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>Amplitude</span>
              <span className="font-mono text-[#0577D1]">{amplitude.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="2.5"
              step="0.1"
              value={amplitude}
              onChange={handleAmplitudeChange}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-[#0577D1]"
            />
          </div>

          <p className="text-[10px] text-slate-400 dark:text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
            Drag to orbit · Scroll to zoom
          </p>
        </div>
      )}
    </div>
  );
}
