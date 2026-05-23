# Changelog

## Unreleased

- Added Playwright as a dev dependency and used it to test the built side-panel UI.
- Fixed a side-panel blank-screen runtime error caused by the Zod import shape in the Plasmo production bundle.
- Added visible frontend validation for incomplete property-address searches.
- Updated mock fallback behavior so searched addresses are reflected in the property summary while live APIs are not configured.
- Changed the copy-summary action from sticky to normal page flow after visual QA showed it covering content.
- Captured desktop and mobile Playwright screenshots under `output/playwright/`.
- Connected the app to Supabase project `jpkvravqwdrpxpdexglq`, applied the `property_searches` migration, deployed all six Edge Functions with JWT verification enabled, and verified live `property-search` plus `record-copy` calls.
- Researched Google Maps Platform Geocoding API v4 docs and documented it as a planned backend-only address normalization/geocoding provider for the Supabase `property-search` flow.
- Researched official RentCast documentation from `https://developers.rentcast.io/reference/introduction`.
- Added RentCast `/properties` endpoint notes, query parameters, pagination behavior, rate limit, and source limitations.
- Added RentCast `/avm/value` notes and the rule that AVM market value must not become replacement cost or Coverage A.
- Added RentCast field mapping draft for future normalization.
- Added ADRs for backend proxy use, AVM market-context boundaries, and preserving source paths.
- Researched FEMA OpenFEMA API behavior and Disaster Declarations Summaries metadata.
- Added FEMA API query notes, provider contract guidance, source limitations, and disaster-context-only ADR.
- Checked the `FEMA/fema-maps` GitHub repository and documented it as FEMA region/admin boundary GeoJSON, not flood-zone data.
- Researched USGS Earthquake Catalog API behavior.
- Added USGS query notes, GeoJSON contract guidance, source limitations, and earthquake-context-only ADR.
- Checked USGS `nshmp-haz` GitHub/GitLab repositories and documented it as future backend-only probabilistic seismic hazard modeling context.
- Added NSHMP provider contract notes, normalization guidance, and backend-only modeled-context ADR.
- Added live MVP Supabase Edge Function architecture, provider proxy functions, compact persistence migration, and live/mock extension switching.
- Added Paperclip control-plane setup for HaiderHomes with CEO, CTO, Frontend Lead, Backend Engineer, QA Engineer, Data Engineer, and Security Officer agents.
- Updated Paperclip agent operating instructions in `AGENTS.md` so the CEO delegates specialist work instead of doing all implementation directly.
- Configured Paperclip agents for Kimi/Moonshot `moonshot-v1-128k` after Hermes Agent required a 64k+ context window.
- Fixed Agent Chat Gemini support by adding a Gemini-specific adapter payload/response parser and mapping UI role `agent` to provider role `user`.
- Added AI provider registry/tests and validation tests.
- Added production readiness tooling: `pnpm ready:prod`, GitHub Actions QA workflow, and `Brain/PAPERCLIP_OPS_PLAN.md` / `Brain/TESTING_STRATEGY.md`.
- Verified deploy package on 2026-05-23: `pnpm ready:prod`, `pnpm qa`, and `pnpm package` passed; `build/chrome-mv3-prod.zip` produced.
- Recorded current public-deploy blockers: missing local Supabase public env vars for `pnpm smoke:live`, GitHub CLI not authenticated, and Kimi/Moonshot insufficient-balance HTTP 429 for Paperclip agent heartbeats.
- Added `Brain/COMPANY_STATUS.md` as the current operational status source for company/software readiness.
- Fixed `src/services/ai-adapter.ts` after copied line-number prefixes caused TypeScript syntax errors; reran `pnpm qa` successfully.
- Confirmed Paperclip local health endpoint is OK while live smoke testing remains blocked by missing local Supabase public env vars.
- Moved Hermes global config and all HaiderHomes Paperclip `hermes_local` agents to NVIDIA provider `nvidia`, sustainable always-on model `qwen/qwen3-next-80b-a3b-instruct`; heavier `qwen/qwen3-coder-480b-a35b-instruct` verified but hit HTTP 429 under concurrent Paperclip load.
- Created a new Paperclip company execution slate for the broker-superpower north star: CEO coordination, Pretext/UX spike, data moat, architecture, QA benchmark, and security/compliance review.
- Reconfigured all HaiderHomes Paperclip `hermes_local` agents to DeepSeek provider `deepseek`, model `deepseek-v4-flash`; set Paperclip company budget to $15/month split across the 7 agents; enabled autonomous 4-hour heartbeats with per-agent concurrency capped at 1; stored `DEEPSEEK_API_KEY` in local Hermes env and verified a direct DeepSeek smoke response.
- Tightened Paperclip company communication: AGENTS.md now requires low-token caveman issue comments and handoffs; each agent capability prompt now tells it to use `STATUS/DID/BLOCK/NEXT/NEED` style and avoid essays.

## 0.1.0

- Created Plasmo/React/TypeScript/Tailwind foundation.
- Added mock property lookup.
- Added normalized `InsurancePropertyProfile`.
- Added Zod validation.
- Added missing-question and warning rules.
- Added side-panel UI cards and copyable summary.
- Added Brain documentation structure.
