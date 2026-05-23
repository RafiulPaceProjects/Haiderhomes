// Layer: Shared Types
// Purpose: Defines reusable property insurance data contracts used across the extension.
// Do not place API calls, UI rendering, or vendor-specific response handling in this file.

export type YesNoUnknown = "yes" | "no" | "unknown"

export type ProviderName = "rentcast" | "fema" | "usgs" | "mock" | "supabase" | "google" | "zillow" | "orchestrator" | "agent_verified"

export type ProviderStatus =
  | "success"
  | "mock"
  | "no_context"
  | "not_configured"
  | "not_found"
  | "unauthorized"
  | "rate_limited"
  | "bad_query"
  | "provider_error"
  | "network_error"
  | "shape_error"

export type ProviderDisplayState = "Live" | "No context" | "Unavailable" | "Mock"

export type ProviderResult<T = unknown> = {
  provider: ProviderName
  operation: string
  status: ProviderStatus
  data?: T
  warnings: string[]
  retrievedAt: string
}

export type AddressSuggestion = {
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

export type SourceFact<T> = {
  value: T | "unknown"
  source: ProviderName
  sourcePath: string
  confidence: "public_record" | "estimated" | "needs_verification" | "confirmed" | "unknown"
  status: "known" | "unknown" | "needs_verification"
}

export type FemaDisasterContext = {
  disasterNumber?: number
  state?: string
  declarationType?: string
  declarationDate?: string
  incidentType?: string
  title?: string
  incidentBeginDate?: string
  incidentEndDate?: string
  area?: string
  programs?: string[]
  sourceRecord?: string
}

export type UsgsEarthquakeContext = {
  id?: string
  magnitude?: number
  place?: string
  time?: string
  updated?: string
  longitude?: number
  latitude?: number
  depthKm?: number
  feltReports?: number
  communityIntensity?: number
  modifiedMercalliIntensity?: number
  pagerAlert?: string
  significance?: number
  sourceUrl?: string
}

export type RealEstateListingContext = {
  source: "zillow" | "rentcast"
  status?: string
  price?: number
  zestimate?: number
  rentZestimate?: number
  daysOnMarket?: number
  listingUrl?: string
  retrievedAt: string
}

export type InsurancePropertyProfile = {
  address: {
    formattedAddress?: string
    city?: string
    state?: string
    zipCode?: string
    county?: string
    latitude?: number
    longitude?: number
  }

  property: {
    propertyType?: string
    bedrooms?: number
    bathrooms?: number
    squareFootage?: number
    lotSize?: number
    yearBuilt?: number
    unitCount?: number
    floorCount?: number
  }

  construction: {
    roofType?: string
    exteriorType?: string
    foundationType?: string
    heatingType?: string
    coolingType?: string
  }

  exposures: {
    garage?: YesNoUnknown
    garageSpaces?: number
    garageType?: string
    pool?: YesNoUnknown
    poolType?: string
    fireplace?: YesNoUnknown
  }

  ownership: {
    ownerNames?: string[]
    ownerType?: string
    ownerOccupied?: YesNoUnknown
  }

  legal: {
    assessorID?: string
    legalDescription?: string
    zoning?: string
  }

  sale: {
    lastSaleDate?: string
    lastSalePrice?: number
  }

  marketValue?: {
    price?: number
    priceRangeLow?: number
    priceRangeHigh?: number
    comparables?: unknown[]
  }

  riskContext?: {
    fema?: FemaDisasterContext[]
    usgs?: UsgsEarthquakeContext[]
  }

  realEstateContext?: {
    latestListing?: RealEstateListingContext
    searchHints?: string[]
  }

  missingQuestions: string[]
  warnings: string[]
}

export type RawPropertyRecord = {
  formattedAddress?: string
  city?: string
  state?: string
  zipCode?: string
  county?: string
  latitude?: number
  longitude?: number
  propertyType?: string
  bedrooms?: number
  bathrooms?: number
  squareFootage?: number
  lotSize?: number
  yearBuilt?: number
  roofType?: string
  roofUpdateYear?: number
  exteriorType?: string
  foundationType?: string
  heatingType?: string
  coolingType?: string
  garage?: boolean
  garageSpaces?: number
  garageType?: string
  pool?: boolean
  poolType?: string
  fireplace?: boolean
  ownerNames?: string[]
  ownerType?: string
  ownerOccupied?: boolean
  assessorID?: string
  legalDescription?: string
  zoning?: string
  lastSaleDate?: string
  lastSalePrice?: number
  marketValue?: {
    price?: number
    priceRangeLow?: number
    priceRangeHigh?: number
    comparables?: unknown[]
  }
  riskContext?: {
    fema?: FemaDisasterContext[]
    usgs?: UsgsEarthquakeContext[]
  }
}

export type RentCastPropertyRecord = {
  id?: string
  formattedAddress?: string
  addressLine1?: string
  addressLine2?: string
  city?: string
  state?: string
  stateFips?: string
  zipCode?: string
  county?: string
  countyFips?: string
  latitude?: number
  longitude?: number
  propertyType?: string
  bedrooms?: number
  bathrooms?: number
  squareFootage?: number
  lotSize?: number
  yearBuilt?: number
  assessorID?: string
  legalDescription?: string
  zoning?: string
  lastSaleDate?: string
  lastSalePrice?: number
  ownerOccupied?: boolean
  owner?: {
    names?: string[]
    type?: string
    mailingAddress?: unknown
  }
  features?: {
    cooling?: boolean
    coolingType?: string
    exteriorType?: string
    fireplace?: boolean
    fireplaceType?: string
    floorCount?: number
    foundationType?: string
    garage?: boolean
    garageSpaces?: number
    garageType?: string
    heating?: boolean
    heatingType?: string
    pool?: boolean
    poolType?: string
    roofType?: string
    roomCount?: number
    unitCount?: number
    viewType?: string
  }
}

export type RentCastAvmValue = {
  price?: number
  priceRangeLow?: number
  priceRangeHigh?: number
  comparables?: unknown[]
}

export type AcordPrefillRow = {
  label: string
  value: string
  confidence: "public record" | "needs verification" | "confirmed" | "unknown"
}

export type AgentVerification = {
  roofType?: string
  roofUpdateYear?: string
  coolingType?: string
  pool?: YesNoUnknown
  ownerOccupied?: YesNoUnknown
}

export type PropertySearchResult = {
  profile: InsurancePropertyProfile
  prefillRows: AcordPrefillRow[]
}

export type PropertyResearchResult = PropertySearchResult & {
  providerResults: ProviderResult[]
  missingQuestions: string[]
  warnings: string[]
  summaryText: string
  searchId?: string
  mode: "live" | "mock"
}
