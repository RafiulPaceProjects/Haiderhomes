// Layer: Edge Shared Services
// Purpose: Calls external provider APIs from Supabase Edge Functions.
// Do not expose API keys to the browser or convert provider payloads into UI labels here.

import type { ProviderResult } from "./property.ts"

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

export async function fetchRentCastProperty(address: string, apiKey: string | undefined) {
  if (!apiKey) {
    return providerResult("rentcast", "property_lookup", "not_configured", ["RENTCAST_API_KEY is not configured."])
  }

  const url = new URL("https://api.rentcast.io/v1/properties")
  url.searchParams.set("address", address)
  url.searchParams.set("limit", "1")
  url.searchParams.set("suppressLogging", "true")

  try {
    const response = await fetch(url, { headers: { "X-Api-Key": apiKey } })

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
    const response = await fetch(url, { headers: { "X-Api-Key": apiKey } })

    if (!response.ok) {
      return providerResult("rentcast", "value_estimate", rentCastStatus(response.status), [`RentCast AVM lookup failed with ${response.status}.`])
    }

    return providerResult("rentcast", "value_estimate", "success", [], await response.json())
  } catch {
    return providerResult("rentcast", "value_estimate", "network_error", ["Could not reach RentCast AVM API."])
  }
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
    const response = await fetch(url)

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
    const response = await fetch(url)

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
