# Architecture

Main flow:

Chrome Extension Side Panel -> UI components -> service layer -> mock API layer -> normalization layer -> insurance rules layer -> copyable summary output

Current live backend flow:

Chrome Extension Side Panel -> service layer -> Supabase Edge Function `property-search` -> provider calls -> normalization -> compact persistence -> UI result cards

## Extension UI Layer

React components render the side panel, popup, cards, forms, warnings, and copy actions. Components should stay presentational where possible and should not contain vendor API logic.

## Service Layer

Services coordinate lookups and compose results. External provider integrations must live here or behind a future backend proxy. UI files should call services instead of importing provider logic directly.

## Mock API Layer

Mock services provide realistic local data while the product foundation is built. Mock data should intentionally include missing fields so unknown-handling stays visible.

## Normalization Layer

Normalization converts vendor-shaped data into `InsurancePropertyProfile`. It must stay pure, deterministic, and testable.

## Insurance Rules Layer

Rules derive missing questions and warnings from normalized property facts. This layer must not call APIs or invent answers.

## Future Backend/API Proxy Layer

Paid-provider API calls and secrets should run behind a backend proxy, not inside the extension. This layer can later protect RentCast credentials, apply rate limits, log provider behavior, and normalize failure states.

Google Geocoding responsibilities:

- Run only from the backend/Supabase Edge Function layer with `GOOGLE_MAPS_API_KEY` stored as a server-side secret.
- Normalize user-entered addresses and return latitude/longitude, formatted address, Place ID, postal address parts, and geocode granularity.
- Act as an address/location context provider before or alongside RentCast.
- Provide coordinates for FEMA and USGS lookups when RentCast is not configured or returns no property.
- Keep Google address confidence separate from property facts; geocoding is not public-record property data.
- Use field masks to reduce response size and latency.
- Treat `regionCode` and `locationBias` as biasing/disambiguation helpers, not hard validation.

RentCast-specific proxy responsibilities:

- Add the `X-Api-Key` header server-side.
- Enforce the documented 20 requests/second provider rate limit.
- Preserve relevant response headers such as `X-Total-Count`.
- Optionally pass `suppressLogging=true` for sensitive address searches when the product requires minimized provider query logging.
- Convert RentCast status codes and failures into a stable internal `ProviderResult`.
- Keep raw provider payloads out of UI components.

FEMA-specific proxy responsibilities:

- Query OpenFEMA datasets with `$select`, `$filter`, `$top`, and `$skip`.
- Keep retrieval timestamps for citation and source-audit purposes.
- Normalize disaster declaration records into risk context only.
- Avoid using disaster declarations as property-level flood-zone or loss-history answers.
- Treat FEMA region layers from `FemaRegions`, ArcGIS `RegHQs`, or `FEMA/fema-maps` as administrative context only.
- Keep administrative map overlays separate from hazard/risk layers.

USGS-specific proxy responsibilities:

- Query the Earthquake Catalog with `format=geojson`.
- Use bounded latitude/longitude/radius/time/magnitude searches.
- Prefer `maxradiuskm` for property-centered searches.
- Normalize earthquake features into risk context only.
- Avoid converting event history into carrier eligibility or structural risk approval.

Future NSHMP responsibilities:

- Treat `nshmp-haz` as a backend/offline compute dependency, not an extension dependency.
- Pin Java/Docker/model versions and record them with outputs.
- Queue or cache calculations so the side panel remains fast.
- Normalize outputs as modeled seismic hazard context, separate from observed earthquake events.
- Avoid turning modeled hazard outputs into carrier approval, property-specific vulnerability, or eligibility decisions.

## Future Database Layer

Supabase can later store user preferences, reviewed properties, saved summaries, audit history, and organization settings. No persistence is implemented yet.

## Future AI Summary Layer

AI can later summarize property risk context, but it must cite source fields, preserve unknowns, and avoid turning market value into replacement cost.
