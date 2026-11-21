# Test Plan

## Scope

Testing covers the frontend landing page, responsive layouts, theme switching, 3D WebGL visualizations, and module routes. Backend API and mathematical domain services will be covered as those components are implemented.

Authentication checks require valid `frontend/.env.local` Supabase credentials and the profile migration applied in the target Supabase project. Verify signup with confirmation enabled and disabled, duplicate signup behavior, correct and incorrect login, navbar name/session updates, logout, confirmation callback, and own-profile-only RLS using two test users.

## Frontend Tooling & Verification Commands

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
