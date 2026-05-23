# API Contracts

Current extension mode: live Supabase backend when configured. Mock fallback is allowed in non-production/local demo mode or when `PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK=true`.

Current local QA mode: live Supabase backend using project `jpkvravqwdrpxpdexglq`.

The extension must not contain RentCast keys, Supabase service-role keys, AI provider secrets, or other private credentials.

The normalized internal contract is `InsurancePropertyProfile` in `src/lib/types.ts`.

Future provider contracts should follow this pattern:

1. Provider service fetches raw data.
2. Provider service returns explicit raw shape.
3. Normalization converts raw shape into `InsurancePropertyProfile`.
4. Zod validates normalized data.
5. Insurance rules derive warnings and missing questions.

Provider errors should eventually preserve:

- Provider name.
- Operation attempted.
- Retryability.
- User-safe message.
- Developer/debug message outside the UI.

Frontend search behavior:

- Trim the entered address before calling `searchProperty`.
- Block obviously incomplete addresses before API/mock calls.
- Show a visible user-safe error for invalid input or unexpected search failure.
- In mock fallback mode, echo the searched address in the property summary while keeping provider statuses marked `mock`.

Supabase setup status:

- Project URL: `https://jpkvravqwdrpxpdexglq.supabase.co`.
- `public.property_searches` exists with RLS enabled.
- Edge Functions deployed: `property-search`, `record-copy`, `rentcast-property`, `rentcast-avm`, `fema-disasters`, and `usgs-earthquakes`.
- All deployed functions currently require JWT verification.
- `property-search` persists compact snapshots when Supabase service-role environment is available in the function runtime.
- `RENTCAST_API_KEY` must be set in Supabase secrets before RentCast property and AVM providers can return live facts.
- Google Geocoding is researched but not implemented. `GOOGLE_MAPS_API_KEY` is not configured yet.
- Zillow-compatible latest listing context is adapter-based, not a direct open Zillow public API. Use `ZILLOW_COMPATIBLE_API_KEY`, `ZILLOW_COMPATIBLE_BASE_URL`, `ENABLE_ZILLOW_COMPATIBLE_LOOKUP`, and `REAL_ESTATE_SEARCH_DEPTH` only in Supabase Edge Function secrets/config.

## Live MVP Property Search Contract

Extension call:

```ts
searchProperty(address: string): Promise<PropertyResearchResult>
```

Supabase Edge function:

```http
POST /functions/v1/property-search
Content-Type: application/json

{
  "address": "742 Evergreen Terrace, Springfield, IL 62704"
}
```

Response includes:

- `profile`: normalized `InsurancePropertyProfile`.
- `providerResults`: provider status records for RentCast property, RentCast AVM, FEMA, and USGS.
- `prefillRows`: ACORD-style draft rows.
- `missingQuestions`: derived verification questions.
- `warnings`: derived source/insurance warnings.
- `summaryText`: copyable summary.
- `searchId`: persisted search id when Supabase persistence succeeds.
- `mode`: `live` or `mock`.

Provider status semantics:

- `success`: live provider returned usable context.
- `no_context` / `not_found`: request succeeded but no relevant context was found.
- `not_configured`: backend secret/config is missing.
- `unauthorized`, `rate_limited`, `bad_query`, `provider_error`, `network_error`, `shape_error`: unavailable/error states.
- `mock`: local mock fallback.

Cached live responses must return the same top-level contract as fresh live responses, including `prefillRows`, `summaryText`, and `mode: "live"`.

## Zillow-Compatible Provider Contract Notes

Researched: 2026-05-23.

Access model:

- No broad public Zillow API should be assumed.
- Official-style access is either licensed Zillow/Retsly public-record access or Bridge Interactive / RESO Web API access when MLS/customer approval is granted.
- Third-party wrappers can be used only through an explicit provider adapter and only if their terms allow the intended use.

Backend request contract:

```ts
type ZillowCompatibleRequest = {
  search: string;
  type: "property";
  max_items: 1;
}
```

Current adapter expectation:

- `POST {ZILLOW_COMPATIBLE_BASE_URL}`
- Headers:
  - `Content-Type: application/json`
  - `X-API-Key: {ZILLOW_COMPATIBLE_API_KEY}`
- Body:

```json
{
  "search": "742 Evergreen Terrace, Springfield, IL 62704",
  "type": "property",
  "max_items": 1
}
```

Accepted provider response shapes:

- `results[0]`
- `property`
- root object

Normalized output:

```ts
type RealEstateListingContext = {
  source: "zillow" | "rentcast";
  status?: string;
  price?: number;
  zestimate?: number;
  rentZestimate?: number;
  daysOnMarket?: number;
  listingUrl?: string;
  retrievedAt: string;
}
```

Mapped source fields:

- `status`, `listingStatus`, `homeStatus` -> `status`
- `price`, `listPrice`, `financials.price` -> `price`
- `zestimate`, `financials.zestimate` -> `zestimate`
- `rentZestimate`, `financials.rent_zestimate`, `financials.rentZestimate` -> `rentZestimate`
- `daysOnMarket`, `facts.daysOnMarket` -> `daysOnMarket`
- `url`, `listingUrl`, `hdpUrl` -> `listingUrl`

Orchestrator policy:

- Default `searchDepth` is `"low_cost"`.
- In low-cost mode, skip Zillow-compatible lookup when RentCast property and AVM both succeed.
- Call Zillow-compatible lookup when:
  - request body sets `includeZillow: true`;
  - `REAL_ESTATE_SEARCH_DEPTH=deep`;
  - primary property or AVM source is incomplete and `ENABLE_ZILLOW_COMPATIBLE_LOOKUP=true`.

Provider result operation:

```ts
ProviderResult<RealEstateListingContext | null> {
  provider: "zillow";
  operation: "latest_listing_context";
  status: ProviderStatus;
}
```

Safety rules:

- Do not call Zillow or Zillow-compatible APIs from the browser extension.
- Do not scrape Zillow pages or hidden endpoints.
- Do not store official Zillow/Retsly/Bridge data if contract terms forbid caching/retention.
- Treat listings, Zestimates, and rent estimates as market context only.
- Never map listing/Zestimate values to replacement cost, Coverage A, eligibility, occupancy truth, or prior-loss history.

## Google Geocoding Provider Contract Notes

Official docs researched: 2026-05-22.

Current implementation status: planned only. No code or deployed Edge Function currently calls Google Geocoding.

Preferred placement:

- Backend-only Supabase Edge Function/shared provider module.
- Do not call Google Geocoding directly from the browser extension.
- Store Google Maps Platform credentials server-side as `GOOGLE_MAPS_API_KEY`.

Suggested provider result:

```ts
type GoogleGeocodeResult = ProviderResult<{
  placeId?: string;
  formattedAddress?: string;
  latitude?: number;
  longitude?: number;
  granularity?: string;
  regionCode?: string;
  postalCode?: string;
  state?: string;
  city?: string;
  county?: string;
  addressLines?: string[];
  types?: string[];
  plusCode?: unknown;
}>
```

Recommended operation names:

- `address_geocode`
- `reverse_geocode`
- `place_geocode`

Backend request rules:

- Use Geocoding API v4.
- Forward geocode endpoint: `GET https://geocode.googleapis.com/v4/geocode/address/{encodedAddress}`.
- Reverse geocode endpoint: `GET https://geocode.googleapis.com/v4/geocode/location/{latitude},{longitude}`.
- Prefer headers: `X-Goog-Api-Key` and `X-Goog-FieldMask`.
- Recommended field mask: `results.placeId,results.location,results.granularity,results.formattedAddress,results.postalAddress,results.addressComponents,results.types,results.plusCode`.
- For US-focused MVP searches, consider `regionCode=US`; remember this is a bias, not a proof of address validity.
- Use `locationBias` only for disambiguation and never as a guarantee that results are inside a region.

Provider result statuses should distinguish:

- `success`: Google returned a usable address/geocode result.
- `no_context`: no geocode result for a valid request.
- `not_configured`: `GOOGLE_MAPS_API_KEY` is missing.
- `unauthorized`: key is invalid, restricted incorrectly, or API is not enabled.
- `rate_limited`: Google quota/rate limits were hit.
- `bad_query`: unsupported or malformed address/location input.
- `provider_error`: Google returned an unexpected failure.
- `network_error`: backend could not reach Google.
- `shape_error`: response did not match expected v4 shape.

Normalization guidance:

- Use Google only to normalize address/location context and coordinates.
- Preserve Google `placeId` and `granularity` as source metadata.
- Map postal address fields into `profile.address` only when they are present and credible.
- Feed latitude/longitude into FEMA/USGS provider calls when RentCast is unavailable.
- Do not map Google output into property facts such as year built, square footage, construction, ownership, sale, taxes, replacement cost, or underwriting answers.

## RentCast Provider Contract Notes

Official docs researched: 2026-05-22.

Do not call RentCast directly from the browser extension. The API key is sent with `X-Api-Key`, so requests must go through a future backend/API proxy.

Planned proxy endpoints:

- `GET /api/providers/rentcast/properties?address=...`
- `GET /api/providers/rentcast/properties/:id`
- `GET /api/providers/rentcast/avm/value?address=...`

Backend request rules:

- Store the RentCast API key server-side only.
- Add `X-Api-Key` server-side.
- Consider forwarding `suppressLogging=true` when requests include sensitive customer-entered addresses and compliance posture requires minimized provider query logging.
- Respect the documented 20 requests/second API rate limit.
- Cache property records and AVM responses where allowed by product/legal policy.
- Preserve response headers that matter for pagination, especially `X-Total-Count` when `includeTotalCount=true`.

Provider result shape should distinguish:

- `success`: RentCast returned usable data.
- `not_found`: no matching property record.
- `unauthorized`: API key missing, invalid, or expired.
- `rate_limited`: rate limit exceeded.
- `provider_error`: RentCast returned an unexpected failure.
- `network_error`: backend could not reach RentCast.

Example future shape:

```ts
type ProviderResult<T> = {
  provider: "rentcast";
  operation: "property_lookup" | "property_by_id" | "value_estimate";
  status: "success" | "not_found" | "unauthorized" | "rate_limited" | "provider_error" | "network_error";
  data?: T;
  headers?: {
    totalCount?: number;
    limit?: number;
  };
  warnings: string[];
};
```

RentCast property-record raw types should include at least:

- Address: `id`, `formattedAddress`, `addressLine1`, `addressLine2`, `city`, `state`, `stateFips`, `zipCode`, `county`, `countyFips`, `latitude`, `longitude`.
- Property: `propertyType`, `bedrooms`, `bathrooms`, `squareFootage`, `lotSize`, `yearBuilt`.
- Legal/public record: `assessorID`, `legalDescription`, `subdivision`, `zoning`.
- Sale/history: `lastSaleDate`, `lastSalePrice`, `history`.
- Features: `features.cooling`, `features.coolingType`, `features.exteriorType`, `features.fireplace`, `features.fireplaceType`, `features.floorCount`, `features.foundationType`, `features.garage`, `features.garageSpaces`, `features.garageType`, `features.heating`, `features.heatingType`, `features.pool`, `features.poolType`, `features.roofType`, `features.roomCount`, `features.unitCount`, `features.viewType`.
- Owner: `owner.names`, `owner.type`, `owner.mailingAddress`, `ownerOccupied`.
- Taxes/HOA: `taxAssessments`, `propertyTaxes`, `hoa.fee`.

RentCast AVM raw types should include the returned estimate, range, and comparable sale listings. Do not map this output to replacement cost.

## FEMA OpenFEMA Provider Contract Notes

Official docs researched: 2026-05-22.

OpenFEMA does not require an API key, but calls should still go through the backend when combined with user-entered property addresses so caching, request shaping, and source attribution stay consistent.

Planned proxy endpoint:

- `GET /api/providers/fema/disaster-declarations?state=...&county=...`

Backend request rules:

- Use `https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries`.
- Prefer `$select` to return only fields needed by the app.
- Use `$filter` for state/county/incident/date filtering.
- Use `$top` and `$skip` for paging when needed.
- Avoid `$count=true` on every paged request for large/complex queries.
- Preserve FEMA metadata such as `lastRefresh`, dataset version, and record `id`/`hash` when useful for source audit.
- Store the retrieval date/time when data is accessed so FEMA citation expectations can be satisfied.

Provider result statuses should distinguish:

- `success`: FEMA returned declaration rows.
- `no_context`: no matching disaster declarations found.
- `provider_error`: FEMA returned a failure.
- `network_error`: backend could not reach FEMA.
- `shape_error`: response did not match expected dataset shape.

Raw fields to model first:

- `disasterNumber`
- `state`
- `declarationType`
- `declarationDate`
- `fyDeclared`
- `incidentType`
- `declarationTitle` or `title`, depending on dataset version field naming
- `incidentBeginDate`
- `incidentEndDate`
- `disasterCloseOutDate`
- `designatedArea` or `declaredCountyArea`, depending on dataset version field naming
- `placeCode`
- `ihProgramDeclared`
- `iaProgramDeclared`
- `paProgramDeclared`
- `hmProgramDeclared`, if present
- `lastRefresh`
- `id`
- `hash`

### FEMA Regions / Map Layer Contract Notes

Official repository checked: 2026-05-22.

FEMA `fema-maps` is not a flood-zone API. It is a small public-domain repository containing GeoJSON files for FEMA regions and headquarters. The README says the region GeoJSON files were generated from the OpenFEMA `FemaRegions` endpoint.

Potential future endpoints:

- `GET /api/providers/fema/regions`
- `GET /api/providers/fema/region-for-state?state=...`
- `GET /api/providers/fema/region-for-point?latitude=...&longitude=...`

Preferred sources:

- Live/current: `https://www.fema.gov/api/open/v2/FemaRegions`
- Live GIS service: `https://gis.fema.gov/arcgis/rest/services/FEMA/RegHQs/MapServer`
- Static fallback/snapshot: `https://github.com/FEMA/fema-maps`

Provider result should be administrative context only:

- `regionNumber`
- `regionName`
- `states`
- `headquartersAddress`
- `headquartersPoint`
- `regionGeometry`
- `source`
- `retrievedAt`

Do not merge this provider with flood-zone or disaster declaration logic. FEMA regions are administrative boundaries.

## USGS Earthquake Provider Contract Notes

Official docs researched: 2026-05-22.

USGS Earthquake Catalog does not require an API key. Calls can be made server-side to keep risk-context caching and response shaping consistent.

Planned proxy endpoint:

- `GET /api/providers/usgs/earthquakes?latitude=...&longitude=...&radiusKm=...&starttime=...&endtime=...&minmagnitude=...`

Backend request rules:

- Use `https://earthquake.usgs.gov/fdsnws/event/1/query`.
- Always request `format=geojson`.
- Use `eventtype=earthquake` unless the product intentionally wants non-earthquake events.
- Use `latitude`, `longitude`, and `maxradiuskm` for property-centered searches.
- Do not send both `maxradius` and `maxradiuskm`.
- Keep query windows bounded to avoid 20,000-event result-limit errors.
- Use `count` before large queries when deciding whether to narrow a search.
- Treat no-data responses as `no_context`, not an error, when the query is valid.

Provider result statuses should distinguish:

- `success`: USGS returned earthquake features.
- `no_context`: valid query returned no events.
- `bad_query`: query parameters invalid or too broad.
- `provider_error`: USGS returned unexpected failure.
- `network_error`: backend could not reach USGS.
- `shape_error`: GeoJSON did not match expected shape.

Raw fields to model first from GeoJSON:

- Feature `id`
- Geometry point coordinates: longitude, latitude, depth
- `properties.mag`
- `properties.place`
- `properties.time`
- `properties.updated`
- `properties.tz`, if present
- `properties.url`
- `properties.detail`
- `properties.felt`
- `properties.cdi`
- `properties.mmi`
- `properties.alert`
- `properties.status`
- `properties.tsunami`
- `properties.sig`
- `properties.net`
- `properties.code`
- `properties.type`

## USGS NSHMP Hazard Provider Contract Notes

Official repositories checked: 2026-05-22.

`nshmp-haz` is not a lightweight web API for browser use. It is a Java/Gradle/Docker-capable hazard calculation project. Treat it as a future backend/offline compute dependency only.

Potential future backend endpoint:

- `POST /api/providers/usgs/nshmp/hazard`

Minimum request shape:

```ts
type NshmpHazardRequest = {
  latitude: number;
  longitude: number;
  model: string;
  intensityMeasure: "PGA" | "SA0P2" | "SA1P0";
  returnPeriodYears?: number;
  siteClass?: string;
};
```

Minimum response shape:

```ts
type NshmpHazardResult = {
  provider: "usgs-nshmp";
  status: "success" | "unsupported_location" | "bad_request" | "compute_error" | "not_configured";
  model: string;
  modelVersion?: string;
  inputs: NshmpHazardRequest;
  outputs?: {
    hazardCurve?: unknown;
    deaggregation?: unknown;
    summaryValues?: Record<string, number>;
  };
  warnings: string[];
  runAt: string;
};
```

Backend rules:

- Run NSHMP calculations outside the extension.
- Pin and record the exact NSHMP version or release.
- Pin and record model/configuration files.
- Set strict execution limits and queue long-running jobs.
- Cache deterministic results by location, model, intensity measure, return period, and site assumptions.
- Return `not_configured` until the backend has Java/Docker/model assets installed.
- Never merge this result with USGS Earthquake Catalog event history.

Insurance rule:

- Output is modeled seismic hazard context only. It is not earthquake coverage approval, not carrier eligibility, and not building vulnerability.
