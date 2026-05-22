# Normalization Logic

Normalization should convert raw property data into the insurance-facing `InsurancePropertyProfile`.

Rules:

- Missing strings stay missing and display as `Unknown`.
- Missing booleans become `"unknown"`.
- `false` booleans may become `"no"` only when the source explicitly provides `false`.
- Market value stays under `marketValue`.
- Replacement cost should never be derived from market value.
- Risk context from FEMA/USGS belongs under `riskContext`.
- Normalization must stay pure and must not call external APIs.
- RentCast `features.*` fields must be flattened into the internal construction and exposure groups without losing the original source field path.
- RentCast root `ownerOccupied` maps to internal `ownership.ownerOccupied` as yes/no/unknown.
- RentCast `owner.names` maps to `ownership.ownerNames`.
- RentCast `owner.type` maps to `ownership.ownerType`.
- RentCast `features.roofType` maps to `construction.roofType`, but RentCast does not make that a verified roof age or roof condition.
- RentCast `features.coolingType` and `features.heatingType` can suggest system type, but update years still remain missing unless another source provides them.
- RentCast `features.garage` should be preferred over deriving garage solely from `features.garageSpaces` when both are available. If both are missing, garage is unknown.
- RentCast feature strings may include `/`-separated values; preserve the source value and avoid over-normalizing into a single invented material/system.
- RentCast `features.viewType` values like `Flood Zone` or `Flood Plain` are context only and must not become verified flood-zone status.
- RentCast tax assessments, property taxes, sale history, and HOA details are useful context but should not be treated as underwriting answers unless a specific carrier workflow asks for them.
- FEMA OpenFEMA records normalize into `riskContext.fema` only. They must not set flood-zone status, prior-loss status, or property damage status.
- FEMA county/designated-area data should be matched by state and county/area carefully because field naming differs by dataset version and historical county availability is incomplete before 1964.
- FEMA region geometry from `FemaRegions` or `fema-maps` should normalize into administrative context only, not risk context unless the UI explicitly labels it as administrative FEMA region context.
- USGS records normalize into `riskContext.usgs` only. They must not set earthquake eligibility, seismic-zone status, retrofit status, or structural vulnerability.
- USGS query times should be stored with timezone context; UTC is assumed by the source when no timezone is specified.
- USGS NSHMP modeled hazard output should normalize separately from observed event history. It can become `riskContext.seismicHazardModel` or a future `modeledHazards.usgsNshmp`, but should not be merged into `riskContext.usgs[]` earthquake event rows.
- NSHMP output must preserve model name, model version, input assumptions, run timestamp, and warnings.

Example:

- Missing `pool` -> `pool: "unknown"` -> UI displays `Pool: Unknown`.
- Missing `ownerOccupied` -> `ownerOccupied: "unknown"` -> UI displays `Owner Occupied: Unknown`.
- Existing `roofType` with missing roof update year -> display roof type and ask for roof update year.

## RentCast Field Mapping Draft

Source: `GET /v1/properties`

| RentCast field | Internal field | Notes |
| --- | --- | --- |
| `formattedAddress` | `address.formattedAddress` | Public-record formatted address. |
| `city` | `address.city` | Preserve as provided. |
| `state` | `address.state` | Two-character abbreviation. |
| `zipCode` | `address.zipCode` | Five-digit zip. |
| `county` | `address.county` | County name. |
| `latitude` / `longitude` | `address.latitude` / `address.longitude` | Coordinates for risk context lookups. |
| `propertyType` | `property.propertyType` | Use documented enum value as display value. |
| `bedrooms` / `bathrooms` | `property.bedrooms` / `property.bathrooms` | `0` bedrooms can mean studio. |
| `squareFootage` | `property.squareFootage` | Living area. |
| `lotSize` | `property.lotSize` | Parcel lot area. |
| `yearBuilt` | `property.yearBuilt` | Public-record construction year. |
| `features.floorCount` | `property.floorCount` | Stories/floors when available. |
| `features.unitCount` | `property.unitCount` | Useful for multi-dwelling properties. |
| `features.roofType` | `construction.roofType` | Still ask roof update/replacement year. |
| `features.exteriorType` | `construction.exteriorType` | Public-record descriptor. |
| `features.foundationType` | `construction.foundationType` | Public-record descriptor. |
| `features.heatingType` | `construction.heatingType` | Still ask heating update year. |
| `features.coolingType` | `construction.coolingType` | Still ask cooling update year. |
| `features.garage` | `exposures.garage` | Missing means unknown. |
| `features.garageSpaces` | `exposures.garageSpaces` | Do not infer if missing. |
| `features.garageType` | `exposures.garageType` | Public-record descriptor. |
| `features.pool` | `exposures.pool` | Missing means unknown, not no. |
| `features.poolType` | `exposures.poolType` | Only meaningful if pool is yes or unknown with descriptor. |
| `features.fireplace` | `exposures.fireplace` | Missing means unknown. |
| `owner.names` | `ownership.ownerNames` | Public-record owner names. |
| `owner.type` | `ownership.ownerType` | `Individual` or `Organization`. |
| `ownerOccupied` | `ownership.ownerOccupied` | Must still be confirmed for underwriting. |
| `assessorID` | `legal.assessorID` | APN/assessor identifier. |
| `legalDescription` | `legal.legalDescription` | County record text. |
| `zoning` | `legal.zoning` | Context only unless carrier asks. |
| `lastSaleDate` | `sale.lastSaleDate` | ISO date. |
| `lastSalePrice` | `sale.lastSalePrice` | Sale history context. |

Source: `GET /v1/avm/value`

| RentCast field family | Internal field | Notes |
| --- | --- | --- |
| estimate/value output | `marketValue.price` | Market value only. |
| low/high range output | `marketValue.priceRangeLow` / `marketValue.priceRangeHigh` | Market range only. |
| comparable listings | `marketValue.comparables` | Preserve as context; do not generate Coverage A. |

## FEMA Field Mapping Draft

Source: `GET /api/open/v2/DisasterDeclarationsSummaries`

| FEMA field | Internal field | Notes |
| --- | --- | --- |
| `disasterNumber` | `riskContext.fema[].disasterNumber` | Event/declaration identifier. |
| `state` | `riskContext.fema[].state` | State-level match context. |
| `declarationType` | `riskContext.fema[].declarationType` | Major disaster, emergency, fire management, etc. |
| `incidentType` | `riskContext.fema[].incidentType` | Hazard category such as flood, hurricane, severe storm, wildfire. |
| `declarationDate` | `riskContext.fema[].declarationDate` | Declaration date. |
| `incidentBeginDate` | `riskContext.fema[].incidentBeginDate` | Incident start. |
| `incidentEndDate` | `riskContext.fema[].incidentEndDate` | Incident end when available. |
| `designatedArea` / `declaredCountyArea` | `riskContext.fema[].area` | Field name may vary by version. |
| `placeCode` | `riskContext.fema[].placeCode` | FEMA location code, not a property identifier. |
| Program flags | `riskContext.fema[].programs` | Context only; not proof of individual property loss. |
| `lastRefresh` | `riskContext.fema[].lastRefresh` | OpenFEMA data-store refresh time. |
| `id` / `hash` | `riskContext.fema[].sourceRecord` | Useful for source audit, not underwriting truth. |

## FEMA Region Mapping Draft

Source options:

- OpenFEMA `GET /api/open/v2/FemaRegions`
- FEMA ArcGIS `RegHQs` MapServer
- Static FEMA GitHub `fema-maps` GeoJSON snapshot

| FEMA region field | Internal field | Notes |
| --- | --- | --- |
| `region` / `cnt_region` | `administrativeContext.femaRegion.number` | Administrative region number only. |
| `name` / `REGION` | `administrativeContext.femaRegion.name` | Display label. |
| `states` | `administrativeContext.femaRegion.states` | Useful for state-to-region lookup. |
| `address`, `city`, `state`, `zipCode` | `administrativeContext.femaRegion.headquartersAddress` | Regional office context only. |
| `loc` | `administrativeContext.femaRegion.headquartersPoint` | Office point, not property risk. |
| `regionGeometry` / GeoJSON polygon | `administrativeContext.femaRegion.geometry` | Optional overlay; not flood zone. |

## USGS Field Mapping Draft

Source: `GET /fdsnws/event/1/query?format=geojson`

| USGS GeoJSON field | Internal field | Notes |
| --- | --- | --- |
| `id` | `riskContext.usgs[].id` | Event id. |
| `geometry.coordinates[0]` | `riskContext.usgs[].longitude` | Event longitude. |
| `geometry.coordinates[1]` | `riskContext.usgs[].latitude` | Event latitude. |
| `geometry.coordinates[2]` | `riskContext.usgs[].depthKm` | Event depth in km. |
| `properties.mag` | `riskContext.usgs[].magnitude` | Magnitude context. |
| `properties.place` | `riskContext.usgs[].place` | Human-readable location. |
| `properties.time` | `riskContext.usgs[].time` | Event time. |
| `properties.updated` | `riskContext.usgs[].updated` | Source update time. |
| `properties.felt` | `riskContext.usgs[].feltReports` | DYFI report count when available. |
| `properties.cdi` | `riskContext.usgs[].communityIntensity` | Community intensity when available. |
| `properties.mmi` | `riskContext.usgs[].modifiedMercalliIntensity` | ShakeMap MMI when available. |
| `properties.alert` | `riskContext.usgs[].pagerAlert` | PAGER alert context. |
| `properties.sig` | `riskContext.usgs[].significance` | USGS significance metric. |
| `properties.url` | `riskContext.usgs[].sourceUrl` | Link to source event page. |

## USGS NSHMP Hazard Mapping Draft

Source options:

- Backend job using `nshmp-haz` Java/JAR/Gradle/Docker execution.
- Future managed backend service if USGS or another approved provider exposes model outputs as a service.

| NSHMP output/input | Internal field | Notes |
| --- | --- | --- |
| input latitude/longitude | `modeledHazards.usgsNshmp.inputs.location` | Property-centered model input. |
| model name | `modeledHazards.usgsNshmp.model` | Must be displayed with result. |
| model version/release | `modeledHazards.usgsNshmp.modelVersion` | Required for auditability. |
| intensity measure | `modeledHazards.usgsNshmp.inputs.intensityMeasure` | Example: PGA or spectral acceleration. |
| return period | `modeledHazards.usgsNshmp.inputs.returnPeriodYears` | Optional depending on calculation. |
| site class/assumption | `modeledHazards.usgsNshmp.inputs.siteClass` | Do not invent if unknown. |
| hazard curve | `modeledHazards.usgsNshmp.outputs.hazardCurve` | Preserve structured output when available. |
| deaggregation | `modeledHazards.usgsNshmp.outputs.deaggregation` | Advanced context only. |
| summary values | `modeledHazards.usgsNshmp.outputs.summaryValues` | Must be labeled as modeled values. |
| run timestamp | `modeledHazards.usgsNshmp.runAt` | Store every compute time. |
| warnings | `modeledHazards.usgsNshmp.warnings` | Include model/input limitations. |
