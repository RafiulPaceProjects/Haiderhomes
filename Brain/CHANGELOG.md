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

## 0.1.0

- Created Plasmo/React/TypeScript/Tailwind foundation.
- Added mock property lookup.
- Added normalized `InsurancePropertyProfile`.
- Added Zod validation.
- Added missing-question and warning rules.
- Added side-panel UI cards and copyable summary.
- Added Brain documentation structure.
