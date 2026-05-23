# Company Status

_Last updated: 2026-05-23_

## Executive Summary

HaiderHomes / Property Risk Copilot is a live MVP candidate controlled through Paperclip. The Chrome extension builds and packages successfully for local/internal deployment. Public production deployment remains yellow until live Supabase smoke testing, GitHub CI, and provider billing are cleared.

## Product Status

- App: Property Risk Copilot, Plasmo Chrome extension side panel.
- Backend: Supabase Edge Functions for `property-search`, provider proxies, and compact persistence.
- Control plane: Paperclip running locally at `http://127.0.0.1:3100`.
- Current deploy artifact: `build/chrome-mv3-prod.zip`.
- Local deploy readiness: green for internal/manual Chrome extension testing.
- Public deploy readiness: yellow / hold.

## Latest Verification

Completed on 2026-05-23:

- `pnpm ready:prod`: passed.
- `pnpm qa`: passed.
  - TypeScript typecheck passed.
  - Jest passed: 4 suites, 9 tests.
  - Plasmo production build passed.
- `pnpm package`: passed.
  - Produced `build/chrome-mv3-prod.zip` around 264 KB.
- `pnpm smoke:live`: not run successfully because local environment lacked:
  - `PLASMO_PUBLIC_SUPABASE_URL`
  - `PLASMO_PUBLIC_SUPABASE_ANON_KEY`

## Paperclip Company

Company ID: `b98d93d6-8f28-4867-8e36-471e69c959dc`

Paperclip is the operating/control plane and should remain separate from the Chrome extension runtime.

### Agents

- CEO: roadmap, priorities, delegation, production readiness ownership.
- CTO: architecture, technical plans, review, release decisions.
- Frontend Lead: Plasmo/React UI, side panel, popup, Agent Chat, UX.
- Backend Engineer: Supabase Edge Functions, migrations, API proxies, secrets, deploy.
- QA Engineer: `pnpm ready:prod`, `pnpm qa`, `pnpm smoke:live`, release verification.
- Data Engineer: RentCast, FEMA, USGS, Google Maps, Zillow-compatible provider behavior and normalization.
- Security Officer: secret hygiene, PII/privacy, insurance-domain and ACORD safety language.

All Paperclip agents were moved to Kimi/Moonshot model `moonshot-v1-128k` because Hermes Agent now requires at least a 64k context window.

## Current Blockers

1. Kimi/Moonshot account billing
   - Paperclip agent heartbeats hit HTTP 429: insufficient balance.
   - Fix: recharge Kimi/Moonshot or move Paperclip agents to another funded provider.

2. Live backend smoke test
   - Local environment does not currently expose the Supabase public URL and anon key needed by `pnpm smoke:live`.
   - Fix: set `PLASMO_PUBLIC_SUPABASE_URL` and `PLASMO_PUBLIC_SUPABASE_ANON_KEY`, then rerun `pnpm smoke:live`.

3. GitHub deployment/CI
   - Remote is configured for `https://github.com/RafiulPaceProjects/Haiderhomes.git`.
   - GitHub CLI is installed but not authenticated.
   - Fix: run `gh auth login`, then commit/push and verify GitHub Actions.

4. Production Supabase secrets
   - Before public deployment, verify Supabase Edge Function secrets exist and are correct:
     - `RENTCAST_API_KEY`
     - `GOOGLE_MAPS_API_KEY`
     - `SUPABASE_URL`
     - `SUPABASE_SERVICE_ROLE_KEY`
     - optional Zillow-compatible provider secrets if enabled.

## Deployment Decision

- Internal/local Chrome extension deploy: GO.
- Public/Chrome Web Store production deploy: HOLD/YELLOW until blockers above are resolved.

## Operating Rule

After each meaningful work session, update Brain docs with:

- What changed.
- Verification results.
- New blockers or risks.
- Paperclip/company state.
- Next required action.
