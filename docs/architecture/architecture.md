# Architecture

## Application structure

- `frontend/` contains the Next.js App Router UI, module workspaces, and the typed client for MathX APIs.
- `backend/` contains the FastAPI routes and mathematical domain services.
- `docs/` stores project requirements, architecture, diagrams, and test documentation.

## Calculator and graphing

The frontend calculator and graphing workspaces call the backend through `frontend/src/lib/math-api.ts`. Set `NEXT_PUBLIC_MATHX_API_URL` when the API is not at `http://localhost:8000`.

FastAPI mounts versioned routes under `/api/v1`:

- `POST /api/v1/calculator/evaluate` evaluates a calculator expression and returns exact and approximate forms when available.
- `POST /api/v1/graphing/plot` detects or accepts a graph type and returns bounded samples, graph metadata, and available analysis.
- `GET /health` is a lightweight service health check.

`backend/app/services/math_engine.py` parses expressions with a restricted Python AST allowlist. It does not use Python `eval`; unsupported syntax and names are rejected. Numerical plotting uses NumPy samples with request bounds and sample counts constrained by the service. Trigonometric input supports degree and radian modes. Graph analysis and plotting are numerical where exact symbolic results are unavailable.

The API allows the configured `FRONTEND_ORIGIN` for browser requests (default `http://localhost:3000`). Keep UI concerns in `frontend/` and expression evaluation, sampling, and API validation in `backend/`.
