# Test Plan

## Scope

Testing covers the frontend landing page, responsive layouts, theme switching, 3D visualizations, module routes, and Calculator, Graphing, Solver, and Volume Lab APIs.

Authentication checks require local Supabase configuration in `frontend/.env.local`. The navbar reads the verified Auth user's email and available `full_name`/`name` metadata. Hosted migration execution state is unknown. Apply `backend/migrations/202612060001_calculation_history.sql` manually before expecting persistent history; validate RLS with two dedicated test accounts. No hosted database or auth tests are run by the local suite.

Password recovery redirects through `/auth/callback?next=/reset-password`. In Supabase **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs. Keep the local `.env.local` out of source control.

The configured Supabase Auth settings were read through the public settings endpoint: email auto-confirm is disabled (email confirmation is enabled) and signups are enabled. The hosted database table inventory and RLS policies could not be inspected with the publishable key; do not infer database state from the migration file alone.

For live auth acceptance checks, use a dedicated test account and remove it through Supabase Dashboard after testing. Do not use a real user's credentials. Check signup and confirmation, duplicate signup response, valid/invalid login, refresh persistence, navbar email/name, logout, recovery email, valid reset, and expired/invalid reset links. These external account flows were not exercised in this implementation turn.

## Frontend Tooling & Verification Commands

### Backend API and math services

From `backend/`, create/activate a virtual environment, install `requirements.txt`, then run:

```powershell
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

The backend suite covers safe expression parsing, calculator results, graph type detection and bounded sampling; algebra modes, complex/repeated roots, multivariable systems and case-sensitive variables; CORS allowlist validation and rate-limit behavior; and sphere, cone, and matching-base spherical-cap triple integrals in both Cartesian and spherical coordinates. Set `FRONTEND_ORIGINS` (comma-separated) or `FRONTEND_ORIGIN` to add exact browser origins. The process-local IP limiter is not a distributed production limiter; use gateway-level throttling for multi-worker deployments.

### Frontend modules

Set `NEXT_PUBLIC_MATHX_API_URL=http://localhost:8000` in `frontend/.env.local` if the API uses a non-default URL. Then use the frontend commands below. Browser smoke checks should evaluate a Calculator expression and plot a 2D function and 3D surface; solve a linear and a quadratic equation, use an Algebra operation, and confirm verification/step messaging; then calculate sphere, cone, and ice-cream-cone volumes with both coordinate methods, inspect bounds, and rotate/zoom the Plotly boundary. Also verify friendly errors appear for invalid dimensions or unsupported equations.

- **Type Check**:
  ```bash
  cd frontend
  pnpm exec tsc --noEmit
  ```
- **Production Build**:
  ```bash
  cd frontend
  pnpm build
  ```
- **Frontend notation regression tests**:
  ```bash
  cd frontend
  pnpm test
  ```
- **Local Development Server**:
  ```bash
  cd frontend
  pnpm dev --port 3000
  ```
- **Acceptance Criteria**:
  - Zero TypeScript compiler diagnostics (`tsc --noEmit`).
  - Next.js production build completes with all static pages pre-rendered.
  - Interactive binary canvas background reacts to pointer movement and clicks without blocking CTA interactions.
  - Interactive 3D surface graph allows 360-degree orbit rotation, zoom, wireframe toggle, and formula selection.
  - Theme toggle switches between light and dark themes with persistence and no hydration mismatch.
  - Module navigation cleanly links to `/calculator`, `/graphing`, `/solver`, and `/volume-lab`.
  - Calculator submits expressions to `POST /api/v1/calculator/evaluate`, displays exact/approximate output when returned, and saves/restores authenticated history after applying the history migration. Signed-out calculations are not persisted.
  - Selecting an equation suggestion immediately adds it and starts plotting. Custom manual equations are submitted with the explicit Add & plot action.
  - Algebra mode solves supported one-, two-, and three-variable systems; uppercase and lowercase variables remain distinct.
  - Reduced-motion preference disables the binary-grid animation loop.
  - Graphing submits expressions to `POST /api/v1/graphing/plot`, renders returned 2D/3D data, and supports equation visibility and view controls.
  - Solver submits to `POST /api/v1/solver/solve`, switches among linear/quadratic/polynomial/Algebra operations, renders exact results and verified steps, and discloses unavailable detailed steps.
  - Volume Lab submits to `POST /api/v1/volume-lab/calculate`, validates dimensions, displays generated Cartesian/spherical bounds, integration order and Jacobian, compares both computed coordinate methods, shows exact/approximate integration output and formula checks, and renders the returned dimension-matched Plotly boundary surface.
