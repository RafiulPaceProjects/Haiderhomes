# Project Context

Property Risk Copilot helps insurance agents research properties, draft ACORD 80-style answers, identify missing underwriting questions, and copy a concise property summary.

The current MVP is a browser-side Plasmo Chrome extension with a live Supabase-backed path when public Supabase env vars are configured, plus a local mock fallback when they are missing or the backend is unavailable.

Provider API keys and private credentials must stay server-side in Supabase Edge Function secrets, never inside the extension bundle.

Important context:

- RentCast gives public-record property facts.
- RentCast market value is not replacement cost.
- FEMA gives disaster history context, not exact flood zone.
- USGS gives earthquake history, not earthquake insurance approval.
- Missing data means unknown, not no.
- Final underwriting truth must be verified with the insured/carrier.

The app should assist agents, not replace carrier underwriting rules, insured attestations, inspection reports, CLUE/loss reports, or replacement-cost estimators.

Current codebase status as of 2026-05-22:

- Git is initialized on `main` with one baseline commit and no remote configured yet.
- Working tree contains uncommitted live-MVP updates across the extension, Supabase functions, Brain docs, CI, and smoke-test tooling.
- `pnpm qa` passes locally: TypeScript typecheck, Jest unit tests, and Plasmo production build all complete.
- Plasmo may log an npm registry package-info fetch failure in restricted network environments while still completing the build.
- Supabase Edge Functions exist under `supabase/functions`.
- The extension calls `property-search` through `src/lib/api-client.ts` when `PLASMO_PUBLIC_SUPABASE_URL` and `PLASMO_PUBLIC_SUPABASE_ANON_KEY` are set.
- `searchProperty` falls back to local mock data if live config is missing or the live backend request fails.
