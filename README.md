# Property Risk Copilot

Property Risk Copilot is a Plasmo Chrome Extension side-panel app for property insurance agents. It helps research public-record property facts, draft ACORD 80-style prefill answers, identify missing underwriting questions, and copy a concise summary.

Current state: live MVP candidate. The extension can call Supabase Edge Functions when public Supabase env vars are configured. Local/demo mock fallback is available, but production builds should keep mock fallback disabled.

## Run Locally

```bash
pnpm install
pnpm dev
```

`pnpm install` also runs a small local compatibility patch that makes Plasmo use Parcel's filesystem cache instead of LMDB. This avoids native cache failures in restricted local environments and does not change extension runtime code.

## QA Checks

```bash
pnpm typecheck
pnpm test
pnpm build
```

Or run all local gates:

```bash
pnpm qa
```

To smoke-test the deployed live Supabase path:

```bash
PLASMO_PUBLIC_SUPABASE_URL=... \
PLASMO_PUBLIC_SUPABASE_ANON_KEY=... \
QA_SMOKE_ADDRESS="742 Evergreen Terrace, Springfield, IL 62704" \
pnpm smoke:live
```

## Load In Chrome

1. Run `pnpm dev`.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on Developer mode.
4. Click Load unpacked.
5. Select the generated Plasmo dev build folder under `build/chrome-mv3-dev`.
6. Open the extension and use the side panel.

## Project Structure

```text
src/
  sidepanel.tsx              Chrome side-panel workflow
  popup.tsx                  Popup entry point
  background.ts              Side-panel behavior setup
  style.css                  Tailwind/global styles
  components/                Display-focused React components
  lib/                       Types, validation, normalization, rules, clients
  services/                  Mock service now, future provider services later
  utils/                     Formatting, unknown handling, copy helpers

Brain/                       Project knowledge center
```

## Future Integration Locations

- RentCast property facts: `src/services/rentcast-service.ts`
- RentCast market value: `src/services/value-service.ts`
- FEMA disaster context: `src/services/fema-service.ts`
- USGS earthquake context: `src/services/usgs-service.ts`
- Supabase browser-safe client setup: `src/lib/api-client.ts`
- Supabase Edge functions: `supabase/functions`
- Supabase persistence schema: `supabase/migrations`
- Normalized insurance contract: `src/lib/types.ts`
- Underwriting warnings/questions: `src/lib/insurance-rules.ts`

Provider secrets must live behind a future backend/API proxy, not inside the extension.

## Live MVP Backend

Supabase Edge Functions included:

- `property-search`: orchestrates RentCast property lookup, RentCast AVM, FEMA disaster context, USGS earthquake context, normalization, and compact persistence.
- `record-copy`: marks a persisted search when the agent copies a summary.
- `rentcast-property`: focused RentCast `/properties` proxy.
- `rentcast-avm`: focused RentCast `/avm/value` proxy.
- `fema-disasters`: focused OpenFEMA disaster declaration proxy.
- `usgs-earthquakes`: focused USGS earthquake event proxy.

Required Supabase secrets:

```bash
supabase secrets set RENTCAST_API_KEY=...
supabase secrets set GOOGLE_MAPS_API_KEY=...
supabase secrets set SUPABASE_URL=...
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...
```

Optional low-cost Zillow-compatible lookup:

```bash
supabase secrets set ZILLOW_COMPATIBLE_API_KEY=...
supabase secrets set ZILLOW_COMPATIBLE_BASE_URL=https://your-provider.example/v1/properties
supabase secrets set ENABLE_ZILLOW_COMPATIBLE_LOOKUP=true
supabase secrets set REAL_ESTATE_SEARCH_DEPTH=low_cost
```

`property-search` now uses an orchestrator policy: Supabase cache first, geocoding/search hints second, RentCast as the primary paid property/AVM source, free FEMA/USGS context after coordinates/state are known, and optional Zillow-compatible lookup only when enabled. In `low_cost` mode the Zillow-compatible call is skipped unless primary sources are incomplete or the request explicitly sends `includeZillow: true`; use `REAL_ESTATE_SEARCH_DEPTH=deep` when freshness is worth the extra call. Zillow does not provide a broadly available public property-data API, so this integration is intentionally provider-compatible rather than scraper-specific.

Required extension env vars:

```bash
PLASMO_PUBLIC_SUPABASE_URL=...
PLASMO_PUBLIC_SUPABASE_ANON_KEY=...
PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=false
```

## Current Limitations

- Local/demo mode can use one mock property when mock fallback is enabled.
- Live RentCast, FEMA, USGS, and Supabase calls require deployed/configured Supabase Edge Functions.
- Market value is displayed only as market context, never replacement cost.
- Unknown public-record fields remain unknown.
- Final underwriting truth must be verified with the insured and carrier.
