# Dev Notes

- Run locally with `pnpm install` and `pnpm dev`.
- Run `pnpm run typecheck` before signing off code changes.
- Run `pnpm run build` after extension UI or bundling-sensitive changes. Plasmo may log an npm registry fetch failure in restricted network environments while still completing the build.
- Playwright UI QA can serve `build/chrome-mv3-prod` locally and open `/sidepanel.html`.
- Keep Playwright screenshots in `output/playwright/`.
- Current Playwright coverage includes initial mock render, invalid-address error, custom-address mock search, copy-summary action, console/page-error checks, and desktop/mobile viewport checks.
- Supabase live project ref is `jpkvravqwdrpxpdexglq`; browser-safe values are in `.env`.
- Deployed Edge Functions currently use `verify_jwt = true`, so browser calls must include the legacy anon JWT or another valid JWT.
- `property-search` and `record-copy` were verified from the built side panel on 2026-05-22 with 200 responses.
- RentCast live facts remain unavailable until `RENTCAST_API_KEY` is set as a Supabase Edge Function secret.
- Google Maps Platform Geocoding API v4 docs were researched on 2026-05-22. It is not implemented yet.
- Future Google Geocoding integration should be backend-only with `GOOGLE_MAPS_API_KEY` stored as a Supabase Edge Function secret.
- Use Google Geocoding for address normalization, Place ID, latitude/longitude, postal address parts, and geocode granularity only; do not use it for property facts or underwriting answers.
- Prefer `X-Goog-Api-Key` plus `X-Goog-FieldMask` and keep the field mask narrow.
- Keep live API logic out of UI components.
- Keep secrets out of the extension bundle.
- Add Zod validation for normalized contracts.
- Use `import * as z from "zod"` for the validation module; the named `z` import caused a production side-panel runtime error in the Plasmo bundle.
- Use mock data first when introducing new UI.
- Mock fallback should clearly reflect the searched address while preserving mocked property facts, so agents can distinguish accepted input from live provider data.
- Preserve unknown values through the whole flow.
- Prefer small service functions and pure normalization helpers.
- RentCast docs were researched on 2026-05-22 from the official developer docs.
- Future RentCast integration must use a backend proxy because auth uses `X-Api-Key`.
- RentCast `/properties` data comes from public county records; field availability varies by county/state.
- RentCast `/avm/value` is market value context only, never replacement cost.
- When adding RentCast types, model `features.*`, `owner.*`, `ownerOccupied`, `taxAssessments`, `propertyTaxes`, `history`, and `hoa` explicitly before normalization.
- FEMA OpenFEMA docs were researched on 2026-05-22. The API is public/no-key and uses OData-style query parameters.
- FEMA `DisasterDeclarationsSummaries` belongs in `riskContext.fema` only; it is not flood-zone data and not property-loss data.
- FEMA `fema-maps` was checked on 2026-05-22. It is useful for FEMA region GeoJSON/admin overlays, not flood-zone verification.
- USGS Earthquake Catalog docs were researched on 2026-05-22. Use `format=geojson`, bounded radius/time queries, and `eventtype=earthquake`.
- USGS results belong in `riskContext.usgs` only; they are not earthquake insurance approval or structural vulnerability scoring.
- USGS `nshmp-haz` was checked on 2026-05-22. It is modeled probabilistic seismic hazard code and must be backend/offline only.
- Do not merge NSHMP modeled hazard outputs with USGS observed earthquake event rows.
- Any future NSHMP result must record model version, input assumptions, run timestamp, and limitations.
- Live MVP browser code calls Supabase Edge Functions only when `PLASMO_PUBLIC_SUPABASE_URL` and `PLASMO_PUBLIC_SUPABASE_ANON_KEY` are present.
- Supabase Edge Functions require server-side `RENTCAST_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` secrets.
- `property_searches` stores compact normalized snapshots and provider statuses, not full raw provider payloads.

## Operational Mandate: Lead Engineer Mode

- **First Principles:** Every architectural decision is derived from fundamental constraints (latency, cost, data integrity).
- **Physics of Software:** Code is treated as a physical system. Minimize entropy (complexity), maximize kinetic energy (velocity).
- **Lean Six Sigma:** Eliminate waste in the development cycle. Tool calls must be high-signal.
- **Brain-First:** The `Brain/` directory is the source of truth. Document every bug, decision, and note immediately.
- **Process Psychology:** Design UI to match the insurance agent's mental model and minimize cognitive load.
