# Data Sources

## Zillow / Bridge / Zillow-Compatible APIs

Researched: 2026-05-23.

Current reality:

- Zillow does not provide a broadly open, self-serve public property/listing API for ordinary app developers.
- Zillow's own Public Records Data Terms describe a Retsly/Zillow real-time API, but access is licensed, requires account registration and written approval, limits usage to approved applications, forbids bulk access, forbids caching/retention, and historically lists a default 1,000 calls/day limit unless Zillow approves more.
- Bridge Interactive is the closest official/enterprise-style path for normalized MLS/listing data. Bridge is a Zillow Group business and uses RESO Web API standards; access is controlled through MLS/customer approval and can include complementary datasets such as Zillow Public Records and Zestimates when authorized.
- Third-party "Zillow API" products generally wrap public Zillow surfaces or licensed/aggregated real estate data. They can be useful for latest listing context, but they are not the same as an official Zillow public API.
- Zillow listing availability can change by market because MLS/data-distribution relationships and listing access standards can change. Do not assume Zillow is complete for every metro.

Official/primary sources checked:

- Zillow Public Records Data Terms: `https://www.zillow.com/corp/PublicDataTerms.htm`
- Zillow Listing Access Standards update: `https://www.zillow.com/news/updating-zillows-listing-access-standards-for-todays-market/`
- Bridge API developer overview: `https://www.bridgeinteractive.com/developers/bridge-api/`
- Zillow Group / Bridge RESO certification announcement: `https://investors.zillowgroup.com/investors/news-and-events/news/news-details/2017/Bridge-Interactive-Receives-RESO-Web-API-Certification/default.aspx`

Third-party market examples checked:

- Zillapi 2026 API availability guide: `https://zillapi.com/blog/is-zillow-api-still-available-2026/`
- HasData Zillow Listing API docs: `https://docs.hasdata.com/apis/zillow/listing`
- SearchAPI Zillow API docs: `https://www.searchapi.io/docs/zillow-api`

Good for this app:

- Latest listing context when a compliant provider is configured.
- Listing status, list price, Zestimate-style value, rent estimate, days on market, URL, photos/schools/agent fields if a licensed provider returns them.
- Market-facing context that may help an insurance agent ask better verification questions.
- Detecting obvious inconsistencies between public record and active listing facts, such as beds/baths/square footage, property type, or recent status changes.

Must not be used for:

- Replacement cost / Coverage A.
- Final underwriting truth.
- Prior loss history.
- Guaranteed occupancy, roof age, updates, or building condition.
- Flood-zone determination.
- Bulk property database creation unless the provider contract explicitly allows it.
- Direct Zillow scraping or hidden endpoint reverse engineering.

Implementation stance:

- Keep Zillow-like data behind `ZILLOW_COMPATIBLE_*` Supabase secrets and provider adapter names.
- Treat provider name `"zillow"` in status UI as "Zillow-compatible listing context" unless the configured provider is actually Zillow/Bridge-authorized.
- Do not call Zillow or third-party Zillow wrappers from the browser extension.
- Do not store provider keys in extension code or public env vars.
- In low-cost mode, call this source only when primary sources are incomplete, the user explicitly requests a deeper lookup, or `REAL_ESTATE_SEARCH_DEPTH=deep`.
- Persist only normalized, minimal, insurance-relevant context. Respect provider-specific no-cache/no-retention terms if official Zillow/Retsly/Bridge data is used.
- Label all listing/Zestimate-like values as market/listing context, not underwriting truth.

Recommended normalized fields:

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

Realtime interpretation:

- Official Zillow/Retsly terms use "real-time API" language for direct server calls, but the license prohibits caching and bulk access.
- Bridge can support on-demand API access and replication workflows when MLS/customer access is approved.
- Third-party wrapper "realtime" usually means the vendor fetches or refreshes data near request time; freshness, legality, caching rights, and cost vary by vendor.
- For Property Risk Copilot, "realtime" should mean "latest provider context retrieved at search time and shown with provider status/retrievedAt," not guaranteed completeness.

## Google Maps Platform Geocoding API v4

Official docs researched: 2026-05-22.

Official docs:

- Overview: `https://developers.google.com/maps/documentation/geocoding`
- Address geocoding: `https://developers.google.com/maps/documentation/geocoding/geocoding`
- Reverse geocoding: `https://developers.google.com/maps/documentation/geocoding/reverse-geocoding`
- Field masks: `https://developers.google.com/maps/documentation/geocoding/choose-fields`
- Quota/cost strategy: `https://developers.google.com/maps/documentation/geocoding/geocoding-strategies`

Current codebase status:

- Not implemented yet.
- No Google Maps Platform key is configured.
- No Supabase Edge Function currently calls Google Geocoding.
- Existing live backend calls RentCast, FEMA, and USGS from `property-search`.
- Google Geocoding should be added as a backend-only provider before or alongside RentCast lookup, not as direct browser-extension code.

Official API shape:

- Geocoding API v4 is generally available.
- Forward geocoding converts an address or Plus Code into place/location data.
- Reverse geocoding converts latitude/longitude into a human-readable address.
- Place ID geocoding can retrieve address data from a Place ID.
- v4 forward geocoding unstructured endpoint pattern: `GET https://geocode.googleapis.com/v4/geocode/address/ADDRESS_STRING`
- v4 structured forward geocoding endpoint pattern: `GET https://geocode.googleapis.com/v4/geocode/address?address.addressLines=...&address.locality=...&address.administrativeArea=...`
- v4 reverse geocoding endpoint pattern: `GET https://geocode.googleapis.com/v4/geocode/location/LATITUDE,LONGITUDE`
- API key can be passed as `key=...` or with the `X-Goog-Api-Key` header.
- Field masks are supported with `X-Goog-FieldMask`, `$fields`, or `fields`; use them to reduce response size and latency.
- v4 geocoding methods have a documented default quota of 25 QPS.
- Google's quota strategy docs also mention rate/cost concerns, request staggering, and caching for high-frequency usage.

Useful response fields for this app:

- `results.placeId`
- `results.location.latitude`
- `results.location.longitude`
- `results.granularity`
- `results.formattedAddress`
- `results.postalAddress.regionCode`
- `results.postalAddress.postalCode`
- `results.postalAddress.administrativeArea`
- `results.postalAddress.locality`
- `results.postalAddress.addressLines`
- `results.addressComponents.longText`
- `results.addressComponents.shortText`
- `results.addressComponents.types`
- `results.types`
- `results.plusCode`

Recommended field mask:

```text
results.placeId,results.location,results.granularity,results.formattedAddress,results.postalAddress,results.addressComponents,results.types,results.plusCode
```

Good for:

- Normalizing user-entered addresses before provider fan-out.
- Obtaining latitude/longitude when RentCast lookup does not return coordinates.
- Deriving city, state, ZIP/postal code, county/admin area components when available.
- Supplying coordinates for FEMA/USGS context when RentCast is not configured or does not find a property.
- Improving resilience of `property-search` while still preserving unknowns.
- Capturing Google `placeId` as a stable source identifier.

Must not be used for:

- Public-record property facts.
- Year built, square footage, construction, roof, owner, sale, tax, or assessor data.
- Replacement cost or Coverage A.
- Flood-zone determination.
- Property-specific underwriting approval.
- Proof of occupancy or prior loss history.

Backend/security rules:

- Do not expose a Google Maps Platform API key in the extension bundle.
- Store the key as a Supabase Edge Function secret, suggested name `GOOGLE_MAPS_API_KEY`.
- Call Google Geocoding from a Supabase Edge Function or shared provider module.
- Prefer `X-Goog-Api-Key` and `X-Goog-FieldMask` headers.
- Cache or persist only what product/legal policy allows under Google Maps Platform terms.
- Keep Google provider status separate from RentCast/FEMA/USGS statuses.

Implementation notes:

- Add a provider operation such as `google:address_geocode`.
- Search status should distinguish `success`, `no_context`, `not_configured`, `unauthorized`, `rate_limited`, `bad_query`, `provider_error`, `network_error`, and `shape_error`.
- Use `regionCode=US` for this US-focused MVP when helpful, but treat region bias as a bias rather than a hard guarantee.
- Use `locationBias` only to disambiguate broad queries; it biases results and does not guarantee containment.
- Reject unsupported address strings where possible before sending them, especially raw latitude/longitude for forward geocoding, P.O. boxes, and non-address intent.
- If Google returns multiple ambiguous results, choose cautiously and expose a missing question or warning rather than pretending certainty.

## RentCast `/properties`

Official docs researched: 2026-05-22.

Official endpoint:

- `GET https://api.rentcast.io/v1/properties`
- Auth uses the `X-Api-Key` request header.
- Search by full `address`, `city`/`state`, `zipCode`, or `latitude`/`longitude` with `radius`.
- `radius` is in miles and has a maximum of 100.
- `limit` is between 1 and 500 and defaults to 50.
- `offset` starts pagination and defaults to 0.
- `includeTotalCount=true` returns the total matching count in the `X-Total-Count` response header.
- RentCast documents a 20 requests/second API rate limit.
- A `suppressLogging=true` query parameter is documented in the 2025 release notes for endpoints when query logging needs to be avoided for security/compliance reasons.

Good for:

- Public-record property attributes.
- Address, county, year built, building size, lot size, owner/public assessor data where available.
- Construction facts when present in source records.
- Assessor ID/APN, legal description, subdivision, zoning, last sale date, last sale price, HOA fee, tax assessments, property taxes, sale history, owner names, owner entity type, and owner mailing address when available.
- Search filters for property type, bedrooms, bathrooms, square footage, lot size, year built, and sale date ranges.

Must not be used for:

- Final underwriting truth.
- Guaranteed roof/plumbing/electrical/HVAC update years.
- Replacement cost.
- Prior losses.
- Guaranteed current occupancy.
- Guaranteed current roof, plumbing, electrical, HVAC condition.
- Exact carrier eligibility.

Important schema notes:

- Property facts come from public county records and availability varies by county and state.
- RentCast says it returns all available fields for each property, so omitted fields must be treated as unknown.
- Key root fields include `id`, `formattedAddress`, `city`, `state`, `stateFips`, `zipCode`, `county`, `countyFips`, `latitude`, `longitude`, `propertyType`, `bedrooms`, `bathrooms`, `squareFootage`, `lotSize`, `yearBuilt`, `assessorID`, `legalDescription`, `zoning`, `lastSaleDate`, and `lastSalePrice`.
- Construction and exposure fields live under `features`, including `features.cooling`, `features.coolingType`, `features.exteriorType`, `features.fireplace`, `features.fireplaceType`, `features.foundationType`, `features.garage`, `features.garageSpaces`, `features.garageType`, `features.heating`, `features.heatingType`, `features.pool`, `features.poolType`, `features.roofType`, `features.floorCount`, `features.unitCount`, and `features.roomCount`.
- Owner fields live under `owner` plus root `ownerOccupied`. `owner.type` may be `Individual` or `Organization`.
- RentCast may return feature strings with multiple values separated by `/`.
- Feature enums are lightly standardized from county data, but new upstream county values can appear before docs are updated.
- `features.viewType` can include terms like `Flood Plain`, `Flood Zone`, `Water`, or `Waterfront`; these are public-record descriptors and must not replace formal flood-zone verification.

## RentCast `/avm/value`

Official endpoint:

- `GET https://api.rentcast.io/v1/avm/value`
- Auth uses the `X-Api-Key` request header.
- Requires either full `address` or `latitude`/`longitude`.
- Optional subject inputs include `propertyType`, `bedrooms`, `bathrooms`, and `squareFootage`.
- Optional comp controls include `maxRadius`, `daysOld`, and `compCount`.
- `compCount` is documented as between 5 and 25.
- `lookupSubjectAttributes` defaults to true and lets RentCast attempt to look up subject property attributes for more relevant comps.

Good for:

- Market value estimate.
- Price range context.
- Comparable sale context where available.
- Current market value / after-repair-value context, depending on RentCast's AVM use case.
- Feeding an agent-facing "market context" card, clearly separated from replacement cost.

Must not be used for:

- Coverage A.
- Replacement cost.
- Insurance-to-value approval.
- Certified appraisal.
- Investment advice.
- Carrier underwriting approval.

Important insurance note:

- RentCast AVM value is a market valuation endpoint. It must remain separate from replacement-cost-estimator data and from any Coverage A recommendation.

## FEMA OpenFEMA

Official docs researched: 2026-05-22.

Official API shape:

- Base path: `https://www.fema.gov/api/open`
- Dataset endpoint pattern: `/api/open/{version}/{entity}`
- Example disaster declaration endpoint: `https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries`
- OpenFEMA is read-only, public, free, and does not require an API key.
- Dataset and field names are case-sensitive.
- JSON responses include metadata and an array of records by default.
- Default page size is 1,000 records; `$top` can return up to 10,000.
- Use `$skip` with `$top` for paging.
- `$count=true` can return a total count, but should be avoided on every large/complex paged request for performance.
- `$select` limits fields returned.
- `$filter` limits records returned.
- `$orderby` sorts server-side.
- `$format` supports JSON, JSONA, CSV, GeoJSON where supported, and Parquet for some datasets.
- `$metadata=off` can suppress metadata in JSON responses.
- `$allrecords=true` is documented as a beta download feature and should be used cautiously.

Relevant dataset:

- `DisasterDeclarationsSummaries`
- Current documented web service: `https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries`
- Describes federally declared disasters beginning in 1953.
- Includes major disaster, emergency, and fire management assistance declarations.
- Includes declared recovery programs and geographic areas.
- County data is not available before 1964.
- Fire Management records are partial because of the historical nature of the dataset.
- FEMA states this is raw, unedited NEMIS data and may contain a small percentage of human error.
- The dataset is refreshed frequently; metadata currently describes update frequency as `R/PT20M`.

Good for:

- Disaster declaration history context.
- County or area-level disaster awareness.
- Incident type, title, declaration date, incident begin/end dates, state, county/designated area, declaration type, and program flags when present.
- Explaining whether a county/state has prior federally declared disaster context.

Must not be used for:

- Exact flood-zone determination.
- Property-level flood eligibility.
- Carrier flood underwriting approval.
- Property-specific prior loss history.
- Proof that an individual property was damaged.
- Proof that a property is inside or outside a FEMA flood zone.
- Official federal financial reporting.

Important insurance note:

- FEMA disaster declarations are historical/contextual. They can support an agent's risk conversation, but they are not a substitute for flood maps, elevation certificates, carrier flood tools, CLUE/loss runs, inspections, or insured statements.

### FEMA `fema-maps` GitHub Repository

Official repository checked: 2026-05-22.

Repository:

- `https://github.com/FEMA/fema-maps`
- Public GitHub repository maintained under the FEMA organization.
- Description: GeoJSON files of FEMA maps/layers that can be used in analysis.
- Current visible contents are FEMA region boundary GeoJSON files, a FEMA headquarters GeoJSON file, README, license, and code of conduct.
- README states that the FEMA Region GeoJSON files show FEMA Region boundaries.
- README states these files were created from the OpenFEMA `FemaRegions` endpoint.
- Repository says the project is in the worldwide public domain.
- The repo had a very small activity footprint when checked: 3 commits, no releases, 5 stars, 1 fork.

Related authoritative source:

- OpenFEMA dataset: `FemaRegions`
- API endpoint: `https://www.fema.gov/api/open/v2/FemaRegions`
- FEMA dataset page says it provides region headquarters address data, headquarters points, and region polygon geometry.
- FEMA ArcGIS service also exposes regional headquarters and region boundaries through `https://gis.fema.gov/arcgis/rest/services/FEMA/RegHQs/MapServer`.

Good for:

- Optional map overlay showing FEMA regional boundaries.
- Determining which FEMA region a property/state belongs to.
- Region-level UI context, such as "FEMA Region V".
- Static fixture/reference data if we want to avoid fetching region geometry at runtime.

Must not be used for:

- Flood-zone determination.
- NFHL/FIRM flood hazard polygon lookup.
- Property-level disaster risk.
- Property-specific underwriting answers.
- Current FEMA disaster declaration status.

Implementation note:

- Prefer the OpenFEMA `FemaRegions` API or FEMA ArcGIS service as the live source if current geometry matters.
- The GitHub repo can be a convenient static snapshot or example, but it should not be treated as the canonical flood map source.
- If region overlays are added, keep them visually separate from hazard/risk layers so agents do not confuse FEMA administrative regions with flood zones.

## USGS Earthquake Catalog

Official docs researched: 2026-05-22.

Official API shape:

- Base path: `https://earthquake.usgs.gov/fdsnws/event/1/`
- Query endpoint: `https://earthquake.usgs.gov/fdsnws/event/1/query`
- Count endpoint: `https://earthquake.usgs.gov/fdsnws/event/1/count`
- Version endpoint: `https://earthquake.usgs.gov/fdsnws/event/1/version`
- Metadata/enumerations endpoint: `https://earthquake.usgs.gov/fdsnws/event/1/application.json`
- Default response format is QuakeML/XML unless `format` is specified.
- Use `format=geojson` for browser/backend-friendly JSON.
- Times use ISO8601; UTC is assumed when no timezone is specified.
- Default `starttime` is now minus 30 days; default `endtime` is present time.
- Circle search requires `latitude`, `longitude`, and either `maxradius` in degrees or `maxradiuskm` in kilometers.
- `maxradius` and `maxradiuskm` are mutually exclusive.
- Rectangle search supports min/max latitude/longitude.
- Combining rectangle and circle filters returns their intersection and can return empty results.
- `limit` is capped at 20,000 events; queries above that can return `400 Bad Request`.
- `offset` starts at 1.
- `orderby` supports time and magnitude sort directions.
- `eventtype=earthquake` filters out non-earthquake events.
- Automated apps should use USGS real-time GeoJSON feeds for simple public displays whenever possible, because those feeds have better performance and availability for that use case.

Good for:

- Earthquake event history near a location.
- Magnitude/date context.
- Recent or historical event counts within a radius.
- Event metadata such as magnitude, time, depth, location, significance, felt reports, ShakeMap/MMI/PAGER alert fields when available.

Must not be used for:

- Earthquake insurance approval.
- Structural risk scoring without a formal model.
- Carrier eligibility decisions.
- Seismic zone assignment by itself.
- Property-specific structural vulnerability.
- Evidence that earthquake coverage should be bound, declined, or priced a certain way.

Important insurance note:

- USGS event history is hazard context only. It does not answer construction quality, retrofit status, soil conditions, liquefaction risk, masonry risk, foundation anchoring, or carrier earthquake eligibility.

## USGS NSHMP Hazard / `nshmp-haz`

Official repositories checked: 2026-05-22.

Repositories:

- Historical GitHub mirror/reference: `https://github.com/usgs/nshmp-haz`
- Current USGS GitLab project: `https://code.usgs.gov/ghsc/nshmp/nshmp-haz`

What it is:

- Java code for National Seismic Hazard Model Project hazard calculations.
- Supports probabilistic seismic hazard analysis workflows, including hazard curves, deaggregation, and related seismic hazard calculations.
- Intended to run as a command-line/JAR/Docker/backend analysis tool, not as a browser-side API.
- The GitHub repository says active development moved to USGS GitLab.
- GitLab releases show ongoing development; this source should be treated as a model/code dependency that can change over time.

Good for:

- Future backend-only modeled seismic hazard context.
- Probabilistic hazard curves or deaggregation outputs when the product needs deeper seismic context than event history.
- Source-aware research into USGS hazard model assumptions.
- Advanced reports where model version, inputs, and assumptions can be shown clearly.

Must not be used for:

- Chrome extension runtime execution.
- Quick property lookup in the side panel.
- Earthquake insurance approval.
- Carrier eligibility decisions.
- Property-specific structural vulnerability by itself.
- Retrofit status, masonry risk, foundation anchoring, soil/liquefaction conclusions, or building-code compliance.

Implementation note:

- Do not bundle NSHMP code, Java runtime, Docker images, or hazard model files into the extension.
- If used later, run it server-side or offline through an explicitly versioned backend job.
- Store model version, configuration path, inputs, output type, run timestamp, and warnings with every result.
- UI labels must say "modeled seismic hazard context" rather than "earthquake risk score" unless a formal scoring methodology is separately designed and documented.
- Keep this source separate from the USGS Earthquake Catalog. The catalog is observed-event history; NSHMP is modeled probabilistic hazard.

## Future RCE Provider

Good for:

- Replacement-cost estimate inputs and outputs.
- Coverage A support.
- Reconstruction assumptions and cost factors.

Must not be used for:

- Market value.
- Prior loss history.
- Occupancy confirmation.
