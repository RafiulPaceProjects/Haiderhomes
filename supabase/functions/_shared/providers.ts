// Layer: Edge Shared Services
// Purpose: Calls external provider APIs from Supabase Edge Functions.
// Do not expose API keys to the browser or convert provider payloads into UI labels here.

import type { ProviderResult, RealEstateListingContext } from "./property.ts"

type GoogleAddressSuggestion = {
  id: string
  formattedAddress: string
  city?: string
  state?: string
  zipCode?: string
  latitude?: number
  longitude?: number
  granularity?: string
  placeId?: string
}

export type SearchHint = {
  formattedAddress: string
  city?: string
  state?: string
  zipCode?: string
  latitude?: number
  longitude?: number
  placeId?: string
}

function now(): string {
  return new Date().toISOString()
}

function providerResult<T>(
  provider: ProviderResult<T>["provider"],
  operation: string,
  status: ProviderResult<T>["status"],
  warnings: string[],
  data?: T
): ProviderResult<T> {
  return {
    provider,
    operation,
    status,
    data,
    warnings,
    retrievedAt: now()
  }
}

function numberFrom(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined
}

function stringFrom(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

async function fetchWithTimeout(url: URL | string, init: RequestInit = {}, timeoutMs = 8000) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    return await fetch(url, {
      ...init,
      signal: init.signal ?? controller.signal
    })
  } finally {
    clearTimeout(timeout)
  }
}

function rentCastStatus(status: number): ProviderResult["status"] {
  if (status === 401 || status === 403) {
    return "unauthorized"
  }

  if (status === 404) {
    return "not_found"
  }

  if (status === 429) {
    return "rate_limited"
  }

  return "provider_error"
}

function readAddressComponent(components: Record<string, any>[] | undefined, type: string, field: "longText" | "shortText" = "longText"): string | undefined {
  const component = components?.find((item) => Array.isArray(item.types) && item.types.includes(type))
  const value = component?.[field]

  return typeof value === "string" ? value : undefined
}

function mapGoogleGeocodeResult(result: Record<string, any>, index: number): GoogleAddressSuggestion | null {
  const formattedAddress = typeof result.formattedAddress === "string" ? result.formattedAddress : undefined

  if (!formattedAddress) {
    return null
  }

  const addressComponents = Array.isArray(result.addressComponents) ? result.addressComponents : undefined
  const placeId = typeof result.placeId === "string" ? result.placeId : undefined
  const latitude = typeof result.location?.latitude === "number" ? result.location.latitude : undefined
  const longitude = typeof result.location?.longitude === "number" ? result.location.longitude : undefined

  return {
    id: placeId ?? `${formattedAddress}-${index}`,
    formattedAddress,
    city: readAddressComponent(addressComponents, "locality") ?? readAddressComponent(addressComponents, "postal_town"),
    state: readAddressComponent(addressComponents, "administrative_area_level_1", "shortText"),
    zipCode: readAddressComponent(addressComponents, "postal_code", "shortText"),
    latitude,
    longitude,
    granularity: typeof result.granularity === "string" ? result.granularity : undefined,
    placeId
  }
}

export async function fetchGoogleAddressGeocode(address: string, apiKey: string | undefined) {
  if (!apiKey) {
    return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", "not_configured", ["GOOGLE_MAPS_API_KEY is not configured."], [])
  }

  const trimmedAddress = address.trim()

  if (trimmedAddress.length < 5) {
    return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", "bad_query", ["Enter a more complete address."], [])
  }

  const url = new URL(`https://geocode.googleapis.com/v4beta/geocode/address/${encodeURIComponent(trimmedAddress)}`)
  url.searchParams.set("regionCode", "US")

  try {
    const response = await fetchWithTimeout(url, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "results.placeId,results.location,results.granularity,results.formattedAddress,results.postalAddress,results.addressComponents,results.types"
      }
    }, 6500)

    if (!response.ok) {
      const status = response.status === 400 ? "bad_query" : response.status === 401 || response.status === 403 ? "unauthorized" : response.status === 429 ? "rate_limited" : "provider_error"
      return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", status, [`Google Geocoding request failed with ${response.status}.`], [])
    }

    const json = await response.json()
    const results = Array.isArray(json.results) ? json.results : []
    const suggestions = results
      .map((result: Record<string, any>, index: number) => mapGoogleGeocodeResult(result, index))
      .filter((suggestion: GoogleAddressSuggestion | null): suggestion is GoogleAddressSuggestion => Boolean(suggestion))
      .slice(0, 5)

    if (suggestions.length === 0) {
      return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", "no_context", ["No matching Google Geocoding address candidates found."], [])
    }

    return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", "success", [], suggestions)
  } catch {
    return providerResult<GoogleAddressSuggestion[]>("google", "address_geocode", "network_error", ["Could not reach Google Geocoding API."], [])
  }
}

export async function fetchRentCastProperty(address: string, apiKey: string | undefined) {
  if (!apiKey) {
    return providerResult("rentcast", "property_lookup", "not_configured", ["RENTCAST_API_KEY is not configured."])
  }

  const url = new URL("https://api.rentcast.io/v1/properties")
  url.searchParams.set("address", address)
  url.searchParams.set("limit", "1")
  url.searchParams.set("suppressLogging", "true")

  try {
    const response = await fetchWithTimeout(url, { headers: { "X-Api-Key": apiKey } }, 8000)

    if (!response.ok) {
      return providerResult("rentcast", "property_lookup", rentCastStatus(response.status), [`RentCast property lookup failed with ${response.status}.`])
    }

    const data = await response.json()
    const property = Array.isArray(data) ? data[0] : undefined

    if (!property) {
      return providerResult("rentcast", "property_lookup", "not_found", ["No matching RentCast property record found."], null)
    }

    return providerResult("rentcast", "property_lookup", "success", [], property)
  } catch {
    return providerResult("rentcast", "property_lookup", "network_error", ["Could not reach RentCast property API."])
  }
}

export async function fetchRentCastAvm(address: string, apiKey: string | undefined) {
  if (!apiKey) {
    return providerResult("rentcast", "value_estimate", "not_configured", ["RENTCAST_API_KEY is not configured."])
  }

  const url = new URL("https://api.rentcast.io/v1/avm/value")
  url.searchParams.set("address", address)
  url.searchParams.set("compCount", "5")
  url.searchParams.set("suppressLogging", "true")

  try {
    const response = await fetchWithTimeout(url, { headers: { "X-Api-Key": apiKey } }, 8000)

    if (!response.ok) {
      return providerResult("rentcast", "value_estimate", rentCastStatus(response.status), [`RentCast AVM lookup failed with ${response.status}.`])
    }

    return providerResult("rentcast", "value_estimate", "success", [], await response.json())
  } catch {
    return providerResult("rentcast", "value_estimate", "network_error", ["Could not reach RentCast AVM API."])
  }
}

function mapZillowCompatibleListing(data: Record<string, any>): RealEstateListingContext | null {
  const property = Array.isArray(data.results) ? data.results[0] : data.property ?? data

  if (!property || typeof property !== "object") {
    return null
  }

  const financials = property.financials && typeof property.financials === "object" ? property.financials : {}
  const facts = property.facts && typeof property.facts === "object" ? property.facts : {}

  return {
    source: "zillow",
    status: stringFrom(property.status) ?? stringFrom(property.listingStatus) ?? stringFrom(property.homeStatus),
    price: numberFrom(property.price) ?? numberFrom(property.listPrice) ?? numberFrom(financials.price),
    zestimate: numberFrom(property.zestimate) ?? numberFrom(financials.zestimate),
    rentZestimate: numberFrom(property.rentZestimate) ?? numberFrom(financials.rent_zestimate) ?? numberFrom(financials.rentZestimate),
    daysOnMarket: numberFrom(property.daysOnMarket) ?? numberFrom(facts.daysOnMarket),
    listingUrl: stringFrom(property.url) ?? stringFrom(property.listingUrl) ?? stringFrom(property.hdpUrl),
    retrievedAt: now()
  }
}

export async function fetchZillowCompatibleProperty(
  address: string,
  apiKey: string | undefined,
  baseUrl: string | undefined
) {
  if (!apiKey || !baseUrl) {
    return providerResult<RealEstateListingContext | null>(
      "zillow",
      "latest_listing_context",
      "not_configured",
      ["ZILLOW_COMPATIBLE_API_KEY and ZILLOW_COMPATIBLE_BASE_URL are not configured."],
      null
    )
  }

  try {
    const url = new URL(baseUrl)
    const response = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey
      },
      body: JSON.stringify({
        search: address,
        type: "property",
        max_items: 1
      })
    }, 10000)

    if (!response.ok) {
      const status = response.status === 400 ? "bad_query" : response.status === 401 || response.status === 403 ? "unauthorized" : response.status === 429 ? "rate_limited" : "provider_error"
      return providerResult<RealEstateListingContext | null>("zillow", "latest_listing_context", status, [`Zillow-compatible provider failed with ${response.status}.`], null)
    }

    const listing = mapZillowCompatibleListing(await response.json())

    if (!listing) {
      return providerResult<RealEstateListingContext | null>("zillow", "latest_listing_context", "no_context", ["No Zillow-compatible listing context found."], null)
    }

    return providerResult<RealEstateListingContext>("zillow", "latest_listing_context", "success", [], listing)
  } catch {
    return providerResult<RealEstateListingContext | null>("zillow", "latest_listing_context", "network_error", ["Could not reach Zillow-compatible provider."], null)
  }
}

export function buildGeocodeSearchHints(address: string, suggestion?: SearchHint | null): string[] {
  const hints = new Set<string>([address.trim()])

  if (suggestion?.formattedAddress) {
    hints.add(suggestion.formattedAddress)
  }

  if (suggestion?.city && suggestion.state && suggestion.zipCode) {
    hints.add(`${suggestion.city}, ${suggestion.state} ${suggestion.zipCode}`)
  }

  if (typeof suggestion?.latitude === "number" && typeof suggestion.longitude === "number") {
    hints.add(`${suggestion.latitude.toFixed(5)},${suggestion.longitude.toFixed(5)}`)
  }

  if (suggestion?.placeId) {
    hints.add(`google_place_id:${suggestion.placeId}`)
  }

  return Array.from(hints).filter(Boolean)
}

export async function fetchFemaDisasters(state?: string, county?: string) {
  if (!state) {
    return providerResult("fema", "disaster_declarations", "no_context", ["State unavailable; FEMA context was not requested."], [])
  }

  const fields = [
    "disasterNumber",
    "state",
    "declarationType",
    "declarationDate",
    "incidentType",
    "declarationTitle",
    "incidentBeginDate",
    "incidentEndDate",
    "designatedArea",
    "placeCode",
    "ihProgramDeclared",
    "iaProgramDeclared",
    "paProgramDeclared",
    "hmProgramDeclared",
    "lastRefresh",
    "id",
    "hash"
  ]
  const url = new URL("https://www.fema.gov/api/open/v2/DisasterDeclarationsSummaries")
  url.searchParams.set("$select", fields.join(","))
  url.searchParams.set("$filter", `state eq '${state.replaceAll("'", "''")}'`)
  url.searchParams.set("$orderby", "declarationDate desc")
  url.searchParams.set("$top", "1000")
  url.searchParams.set("$metadata", "off")

  try {
    const response = await fetchWithTimeout(url, {}, 8000)

    if (!response.ok) {
      return providerResult("fema", "disaster_declarations", "provider_error", [`FEMA request failed with ${response.status}.`])
    }

    const json = await response.json()
    const rows = Array.isArray(json.DisasterDeclarationsSummaries) ? json.DisasterDeclarationsSummaries : []
    const normalizedCounty = county?.toLowerCase().replace(/\s+county$/, "")
    const filtered = normalizedCounty
      ? rows.filter((row: Record<string, unknown>) => String(row.designatedArea ?? "").toLowerCase().includes(normalizedCounty))
      : rows

    if (filtered.length === 0) {
      return providerResult("fema", "disaster_declarations", "no_context", ["No matching FEMA disaster declaration context found."], [])
    }

    return providerResult("fema", "disaster_declarations", "success", [], filtered.slice(0, 25))
  } catch {
    return providerResult("fema", "disaster_declarations", "network_error", ["Could not reach FEMA OpenFEMA API."])
  }
}

export async function fetchUsgsEarthquakes(latitude?: number, longitude?: number) {
  if (typeof latitude !== "number" || typeof longitude !== "number") {
    return providerResult("usgs", "earthquake_events", "no_context", ["Coordinates unavailable; USGS context was not requested."], [])
  }

  const url = new URL("https://earthquake.usgs.gov/fdsnws/event/1/query")
  url.searchParams.set("format", "geojson")
  url.searchParams.set("eventtype", "earthquake")
  url.searchParams.set("latitude", String(latitude))
  url.searchParams.set("longitude", String(longitude))
  url.searchParams.set("maxradiuskm", "100")
  url.searchParams.set("minmagnitude", "4.5")
  url.searchParams.set("starttime", "1900-01-01")
  url.searchParams.set("orderby", "magnitude")
  url.searchParams.set("limit", "10")

  try {
    const response = await fetchWithTimeout(url, {}, 8000)

    if (!response.ok) {
      return providerResult("usgs", "earthquake_events", response.status === 400 ? "bad_query" : "provider_error", [`USGS request failed with ${response.status}.`])
    }

    const json = await response.json()
    const features = Array.isArray(json.features) ? json.features : []

    if (features.length === 0) {
      return providerResult("usgs", "earthquake_events", "no_context", ["No matching USGS earthquake context found."], [])
    }

    const mapped = features.map((feature: Record<string, any>) => ({
      id: feature.id,
      magnitude: feature.properties?.mag,
      place: feature.properties?.place,
      time: typeof feature.properties?.time === "number" ? new Date(feature.properties.time).toISOString() : undefined,
      updated: typeof feature.properties?.updated === "number" ? new Date(feature.properties.updated).toISOString() : undefined,
      longitude: feature.geometry?.coordinates?.[0],
      latitude: feature.geometry?.coordinates?.[1],
      depthKm: feature.geometry?.coordinates?.[2],
      feltReports: feature.properties?.felt,
      communityIntensity: feature.properties?.cdi,
      modifiedMercalliIntensity: feature.properties?.mmi,
      pagerAlert: feature.properties?.alert,
      significance: feature.properties?.sig,
      sourceUrl: feature.properties?.url
    }))

    return providerResult("usgs", "earthquake_events", "success", [], mapped)
  } catch {
    return providerResult("usgs", "earthquake_events", "network_error", ["Could not reach USGS Earthquake Catalog API."])
  }
}
