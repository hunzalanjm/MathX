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

## Algebra Solver

The Math Solver UI is a single Algebra workspace at `/solver`; primary modes are linear, quadratic, polynomial (degree 3–8), and Algebra (simplify, factorize, expand, solve). The frontend reuses the shared API client and KaTeX already used by Calculator. No MathLive package was present in this project, so solver input follows Graphing's keyboard-friendly text input pattern.

`POST /api/v1/solver/solve` accepts `{ mode, operation?, expression }`. The backend parses each side with the restricted expression parser from `math_engine.py`, uses SymPy for supported symbolic operations and roots, and validates mode/degree constraints. Algebra solve mode accepts a single multivariable equation or a system separated by newlines/semicolons; linear systems use `linsolve`, while supported nonlinear systems use `solve`. Returned assignments are substituted into every equation. Underdetermined systems are identified as infinite/parametric; unsupported nonlinear solution families return an error instead of claiming a result. Variable symbols `x`, `X`, `y`, `Y`, `z`, and `Z` remain case-sensitive. Linear equations receive coefficient-based steps; other supported forms explicitly mark detailed derivations unavailable.

## Volume Lab

The dedicated `/volume-lab` workspace uses the existing Plotly dependency and theme conventions without changing Graphing. `POST /api/v1/volume-lab/calculate` accepts a solid (`sphere`, `cone`, or `ice_cream_cone`), coordinate method (`cartesian` or `spherical`), radius, and applicable height dimensions.

`backend/app/services/volume_engine.py` evaluates iterated integrals with SymPy. Cartesian sphere/cone integrals use exact circular cross-section integrals derived from the displayed Cartesian bounds. Spherical integrals use the Jacobian `ρ² sin(φ)`; cone rays use `α = atan(r/h)` and the base-plane radial bound `ρ ≤ h/cos(φ)`. An ice-cream cone is defined as a right cone plus a spherical cap whose base radius matches the cone radius; the cap sphere radius is derived as `R=(r²+t²)/(2t)`. The cap is integrated in spherical coordinates centered at its sphere center and in Cartesian slices along its axis. Both coordinate-specific integrals are evaluated for every supported solid and compared symbolically. Each result is also compared with the independent sphere, cone, or cone-plus-spherical-cap formula before it is returned. Bounds are generated from the selected solid and dimensions and are inspectable in the UI; bound editing is not supported in this milestone.

The API returns explicit bounds, integration steps, exact and approximate volume, verification details, and sampled boundary surfaces for Plotly. The visualization shows the dimension-matched boundary model, not a filled volume. The workspace pairs it with the returned region and bounds. Dimensions are positive and capped at 1000; interactive surfaces are sampled at bounded grid sizes.

The API CORS middleware permits exact default local origins in development and `https://math-x-iota.vercel.app` in production. Add exact origins with comma-separated `FRONTEND_ORIGINS` or the single `FRONTEND_ORIGIN`; wildcard and URL paths are rejected. Set `MATHX_ENVIRONMENT=production` on production deployments. `API_RATE_LIMIT_PER_MINUTE` configures a per-client-IP, in-memory sliding-window cap (default 120). This limiter is per process and may identify a reverse proxy as the client; production deployments with multiple workers should use an edge or shared-store limiter. Expression lengths, AST depth/count, graph sample counts, ranges, and volume dimensions are bounded. A hard per-computation timeout is not implemented: cancelling a Python thread does not stop SymPy work safely, so deploy behind a process/edge timeout and do not treat this service as hostile-input isolated. Keep UI concerns in `frontend/` and expression evaluation, integration, sampling, and validation in `backend/`.
