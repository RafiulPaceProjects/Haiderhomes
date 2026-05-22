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

- Local directory is being prepared as a Git repo for diff visibility.
- `pnpm run typecheck` passes.
- `pnpm exec jest --runInBand` currently fails before running tests because the Jest/ts-jest ESM setup conflicts with TypeScript `verbatimModuleSyntax`.
- Supabase Edge Functions exist under `supabase/functions`.
- The extension calls `property-search` through `src/lib/api-client.ts` when `PLASMO_PUBLIC_SUPABASE_URL` and `PLASMO_PUBLIC_SUPABASE_ANON_KEY` are set.
- `searchProperty` falls back to local mock data if live config is missing or the live backend request fails.
