# Test Plan

## Scope

Testing covers the frontend landing page, responsive layouts, theme switching, 3D WebGL visualizations, module routes, and the Calculator and Graphing Engine APIs.

Authentication checks require the existing `frontend/.env.local` credentials. The current navbar reads the verified Auth user's email and available `full_name`/`name` metadata; no profile table is queried by the auth UI. A prior profile migration exists at `backend/migrations/202611220001_profiles.sql`, but it is not required for these flows and its execution state in the hosted database is unknown. Apply it only if MathX later needs a structured profile record.

Password recovery redirects through `/auth/callback?next=/reset-password`. In Supabase **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to Redirect URLs. Keep the local `.env.local` out of source control.

The configured Supabase Auth settings were read through the public settings endpoint: email auto-confirm is disabled (email confirmation is enabled) and signups are enabled. The hosted database table inventory and RLS policies could not be inspected with the publishable key; do not infer database state from the migration file alone.

For live auth acceptance checks, use a dedicated test account and remove it through Supabase Dashboard after testing. Do not use a real user's credentials. Check signup and confirmation, duplicate signup response, valid/invalid login, refresh persistence, navbar email/name, logout, recovery email, valid reset, and expired/invalid reset links. These external account flows were not exercised in this implementation turn.

## Frontend Tooling & Verification Commands

### Backend Calculator and Graphing

From `backend/`, create/activate a virtual environment, install `requirements.txt`, then run:

```powershell
.\.venv\Scripts\python.exe -m pytest
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

The test suite covers safe expression parsing, exact/approximate calculator results, angle modes, graph type detection, bounded 2D/3D sampling, analysis, and both API routes. For a local frontend on a different origin, set `FRONTEND_ORIGIN` to that origin before starting Uvicorn.

### Frontend Calculator and Graphing

Set `NEXT_PUBLIC_MATHX_API_URL=http://localhost:8000` in `frontend/.env.local` if the API uses a non-default URL. Then use the frontend commands below. Browser smoke checks should evaluate a basic expression and a degree-mode trig expression, then plot a 2D function and a 3D surface; verify errors appear in the workspace when the API is unavailable or rejects an expression.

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
  - Module navigation cleanly links to `/calculator`, `/graphing`, `/solver`, and `/volume-lab` placeholder routes.
  - Calculator submits expressions to `POST /api/v1/calculator/evaluate`, displays exact/approximate output when returned, and supports degree/radian mode and history.
  - Graphing submits expressions to `POST /api/v1/graphing/plot`, renders returned 2D/3D data, and supports equation visibility and view controls.
