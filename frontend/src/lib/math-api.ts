export type AngleMode = "radians" | "degrees";

export interface CalculationResult {
  expression: string;
  exact: string;
  approximate: string | null;
  latex: string;
}

export interface GraphEquationRequest {
  id: string;
  expression: string;
  color: string;
}

export interface GraphItem {
  id: string;
  expression: string;
  color: string;
  graph_type: string;
  error?: string;
  parameters?: string[];
  x?: Array<number | null>;
  y?: Array<number | null>;
  z?: Array<Array<number | null>> | Array<number | null>;
  analysis?: Record<string, unknown>;
}

export interface GraphResponse {
  graphs: GraphItem[];
  domain: {
    x: [number, number];
    y: [number, number];
    angle_mode: AngleMode;
  };
}

const API_BASE = (process.env.NEXT_PUBLIC_MATHX_API_URL || "http://localhost:8000").replace(/\/$/, "");

async function post<T>(path: string, payload: unknown, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new Error("MathX could not reach the math service. Start the FastAPI backend and try again.");
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof data?.detail === "string" ? data.detail : "The math service rejected this request.";
    throw new Error(detail);
  }
  return data as T;
}

export function calculate(expression: string, angleMode: AngleMode) {
  return post<CalculationResult>("/api/v1/calculator/evaluate", { expression, angle_mode: angleMode });
}

export function plotEquations(
  equations: GraphEquationRequest[],
  options: {
    x_min: number;
    x_max: number;
    y_min: number;
    y_max: number;
    angle_mode: AngleMode;
    parameters: Record<string, number>;
  },
  signal?: AbortSignal,
) {
  return post<GraphResponse>("/api/v1/graphing/plot", {
    equations,
    ...options,
    sample_count: 241,
    surface_count: 41,
  }, signal);
}
