// Layer: Edge Shared Orchestration
// Purpose: Chooses low-cost property research providers and returns normalized source context.
// Do not expose provider secrets, scrape websites, or invent missing property facts in this file.

import type { ProviderResult, RealEstateListingContext } from "./property.ts"
import {
  buildGeocodeSearchHints,
  fetchFemaDisasters,
  fetchGoogleAddressGeocode,
  fetchRentCastAvm,
  fetchRentCastProperty,
  fetchUsgsEarthquakes,
  fetchZillowCompatibleProperty
} from "./providers.ts"

type ResearchProviderContext = {
  googleMapsApiKey?: string
  rentCastApiKey?: string
  zillowCompatibleApiKey?: string
  zillowCompatibleBaseUrl?: string
  enableZillowCompatibleLookup?: boolean
  searchDepth?: "low_cost" | "deep"
}

type PropertyResearchPlan = {
  cachePolicy: string
  depth: "low_cost" | "deep"
  steps: string[]
  skipped: string[]
  searchHints: string[]
}

function now(): string {
  return new Date().toISOString()
}

function orchestratorResult(plan: PropertyResearchPlan): ProviderResult<PropertyResearchPlan> {
  return {
    provider: "orchestrator",
    operation: "research_plan",
    status: "success",
    data: plan,
    warnings: plan.skipped,
    retrievedAt: now()
  }
}

function shouldCallZillowCompatible(
  context: ResearchProviderContext,
  propertyResult: ProviderResult,
  avmResult: ProviderResult
) {
  if (!context.enableZillowCompatibleLookup) {
    return false
  }

  if (context.searchDepth === "deep") {
    return true
  }

  return propertyResult.status !== "success" || avmResult.status !== "success"
}

export async function runPropertyResearchOrchestrator(address: string, context: ResearchProviderContext) {
  const depth = context.searchDepth ?? "low_cost"
  const skipped: string[] = []
  const steps = [
    "Use cached Supabase result before paid providers.",
    "Geocode first to normalize address and derive search hints.",
    "Use RentCast as the primary property and AVM source.",
    "Use FEMA and USGS public APIs after coordinates/state are known."
  ]

  const geocodeResult = await fetchGoogleAddressGeocode(address, context.googleMapsApiKey)
  const geocodeSuggestion = geocodeResult.status === "success" && Array.isArray(geocodeResult.data) ? geocodeResult.data[0] : null
  const lookupAddress = geocodeSuggestion?.formattedAddress ?? address
  const searchHints = buildGeocodeSearchHints(address, geocodeSuggestion)

  const propertyResult = await fetchRentCastProperty(lookupAddress, context.rentCastApiKey)
  const property = propertyResult.status === "success" ? propertyResult.data as Record<string, any> : null
  const avmResult = property
    ? await fetchRentCastAvm(property.formattedAddress ?? lookupAddress, context.rentCastApiKey)
    : await fetchRentCastAvm(lookupAddress, context.rentCastApiKey)
  const avm = avmResult.status === "success" ? avmResult.data as Record<string, unknown> : null

  const shouldUseZillowCompatible = shouldCallZillowCompatible(context, propertyResult, avmResult)

  if (shouldUseZillowCompatible) {
    steps.push("Call optional Zillow-compatible provider because deep mode is enabled or primary sources were incomplete.")
  } else {
    skipped.push("Skipped Zillow-compatible lookup to keep costs low; enable deep mode or primary-source fallback to use it.")
  }

  const [femaResult, usgsResult, zillowCompatibleResult] = await Promise.all([
    fetchFemaDisasters(property?.state, property?.county),
    fetchUsgsEarthquakes(property?.latitude, property?.longitude),
    shouldUseZillowCompatible
      ? fetchZillowCompatibleProperty(lookupAddress, context.zillowCompatibleApiKey, context.zillowCompatibleBaseUrl)
      : Promise.resolve<ProviderResult<RealEstateListingContext | null>>({
          provider: "zillow",
          operation: "latest_listing_context",
          status: "not_configured",
          data: null,
          warnings: ["Zillow-compatible lookup was skipped by low-cost orchestrator policy."],
          retrievedAt: now()
        })
  ])

  const fema = Array.isArray(femaResult.data) ? femaResult.data : []
  const usgs = Array.isArray(usgsResult.data) ? usgsResult.data : []
  const latestListing = zillowCompatibleResult.status === "success" ? zillowCompatibleResult.data ?? undefined : undefined
  const plan: PropertyResearchPlan = {
    cachePolicy: "24h exact-address cache before provider calls",
    depth,
    steps,
    skipped,
    searchHints
  }

  return {
    lookupAddress,
    property,
    avm,
    fema,
    usgs,
    latestListing,
    searchHints,
    providerResults: [
      orchestratorResult(plan),
      geocodeResult,
      propertyResult,
      avmResult,
      femaResult,
      usgsResult,
      zillowCompatibleResult
    ]
  }
}
