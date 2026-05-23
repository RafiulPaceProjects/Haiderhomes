// Layer: Edge Shared Domain
// Purpose: Normalizes provider payloads into MVP property research results for Edge Functions.
// Do not call external APIs or store secrets in this file.

export type YesNoUnknown = "yes" | "no" | "unknown"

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

export type ProviderResult<T = unknown> = {
  provider: "rentcast" | "fema" | "usgs" | "mock" | "supabase" | "google" | "zillow" | "orchestrator"
  operation: string
  status: ProviderStatus
  data?: T
  warnings: string[]
  retrievedAt: string
}

type RentCastProperty = {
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
  assessorID?: string
  legalDescription?: string
  zoning?: string
  lastSaleDate?: string
  lastSalePrice?: number
  ownerOccupied?: boolean
  owner?: {
    names?: string[]
    type?: string
  }
  features?: {
    coolingType?: string
    exteriorType?: string
    fireplace?: boolean
    floorCount?: number
    foundationType?: string
    garage?: boolean
    garageSpaces?: number
    garageType?: string
    heatingType?: string
    pool?: boolean
    poolType?: string
    roofType?: string
    unitCount?: number
  }
}

type RentCastAvm = {
  price?: number
  priceRangeLow?: number
  priceRangeHigh?: number
  comparables?: unknown[]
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

type InsurancePropertyProfile = {
  address: Record<string, unknown>
  property: Record<string, unknown>
  construction: Record<string, unknown>
  exposures: Record<string, unknown>
  ownership: Record<string, unknown>
  legal: Record<string, unknown>
  sale: Record<string, unknown>
  marketValue?: Record<string, unknown>
  riskContext?: {
    fema?: unknown[]
    usgs?: unknown[]
  }
  realEstateContext?: {
    latestListing?: RealEstateListingContext
    searchHints?: string[]
  }
  missingQuestions: string[]
  warnings: string[]
}

function yesNoUnknown(value: boolean | undefined): YesNoUnknown {
  if (value === true) {
    return "yes"
  }

  if (value === false) {
    return "no"
  }

  return "unknown"
}

function garageValue(garage: boolean | undefined, spaces: number | undefined): YesNoUnknown {
  if (garage !== undefined) {
    return yesNoUnknown(garage)
  }

  if (typeof spaces === "number") {
    return spaces > 0 ? "yes" : "no"
  }

  return "unknown"
}

function valueOrUnknown(value: string | number | undefined | null): string {
  return value === undefined || value === null || value === "" ? "Unknown" : String(value)
}

function yesNoUnknownLabel(value: unknown): string {
  if (value === "yes") {
    return "Yes"
  }

  if (value === "no") {
    return "No"
  }

  return "Unknown"
}

function formatSquareFeet(value: unknown): string {
  return typeof value === "number" ? `${new Intl.NumberFormat("en-US").format(value)} sq ft` : "Unknown"
}

function formatCurrency(value: unknown): string {
  return typeof value === "number"
    ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value)
    : "Unknown"
}

export function normalizeResearchResult(
  property: RentCastProperty | null,
  avm: RentCastAvm | null,
  fema: unknown[],
  usgs: unknown[],
  fallbackAddress: string,
  options: {
    latestListing?: RealEstateListingContext
    searchHints?: string[]
  } = {}
) {
  const profile: InsurancePropertyProfile = {
    address: {
      formattedAddress: property?.formattedAddress ?? fallbackAddress,
      city: property?.city,
      state: property?.state,
      zipCode: property?.zipCode,
      county: property?.county,
      latitude: property?.latitude,
      longitude: property?.longitude
    },
    property: {
      propertyType: property?.propertyType,
      bedrooms: property?.bedrooms,
      bathrooms: property?.bathrooms,
      squareFootage: property?.squareFootage,
      lotSize: property?.lotSize,
      yearBuilt: property?.yearBuilt,
      unitCount: property?.features?.unitCount,
      floorCount: property?.features?.floorCount
    },
    construction: {
      roofType: property?.features?.roofType,
      exteriorType: property?.features?.exteriorType,
      foundationType: property?.features?.foundationType,
      heatingType: property?.features?.heatingType,
      coolingType: property?.features?.coolingType
    },
    exposures: {
      garage: garageValue(property?.features?.garage, property?.features?.garageSpaces),
      garageSpaces: property?.features?.garageSpaces,
      garageType: property?.features?.garageType,
      pool: yesNoUnknown(property?.features?.pool),
      poolType: property?.features?.poolType,
      fireplace: yesNoUnknown(property?.features?.fireplace)
    },
    ownership: {
      ownerNames: property?.owner?.names,
      ownerType: property?.owner?.type,
      ownerOccupied: yesNoUnknown(property?.ownerOccupied)
    },
    legal: {
      assessorID: property?.assessorID,
      legalDescription: property?.legalDescription,
      zoning: property?.zoning
    },
    sale: {
      lastSaleDate: property?.lastSaleDate,
      lastSalePrice: property?.lastSalePrice
    },
    marketValue: avm ?? undefined,
    riskContext: {
      fema,
      usgs
    },
    realEstateContext: {
      latestListing: options.latestListing,
      searchHints: options.searchHints ?? []
    },
    missingQuestions: [],
    warnings: []
  }

  profile.missingQuestions = deriveMissingQuestions(profile)
  profile.warnings = deriveWarnings(profile)

  const prefillRows = buildPrefillRows(profile)
  const summaryText = buildSummary(profile)

  return {
    profile,
    prefillRows,
    missingQuestions: profile.missingQuestions,
    warnings: profile.warnings,
    summaryText
  }
}

function deriveMissingQuestions(profile: InsurancePropertyProfile): string[] {
  const questions: string[] = []

  if (!profile.construction.roofType) {
    questions.push("Confirm roof type.")
  }

  questions.push("Confirm roof update or replacement year.")

  if (!profile.construction.heatingType) {
    questions.push("Confirm primary heating system type and update year.")
  }

  if (!profile.construction.coolingType) {
    questions.push("Confirm central cooling type and update year.")
  }

  if (!profile.construction.exteriorType) {
    questions.push("Confirm exterior wall construction.")
  }

  if (profile.exposures.pool === "unknown") {
    questions.push("Confirm whether the property has a pool.")
  }

  if (profile.ownership.ownerOccupied === "unknown") {
    questions.push("Confirm whether the home is owner occupied.")
  }

  questions.push("Confirm occupancy, prior losses, and any business use with insured/carrier records.")
  questions.push("Verify flood zone separately; FEMA history is context, not a flood-zone determination.")

  return questions
}

function deriveWarnings(profile: InsurancePropertyProfile): string[] {
  const warnings: string[] = []

  if (profile.marketValue?.price) {
    warnings.push("Market value is not Coverage A. Use an RCE/manual estimator for replacement cost.")
  }

  if (profile.realEstateContext?.latestListing?.price) {
    warnings.push("Active listing and Zestimate-style values are market context only; verify occupancy, condition, and replacement cost separately.")
  }

  if (typeof profile.property.yearBuilt === "number" && profile.property.yearBuilt < 1980) {
    warnings.push("Older homes usually require verified roof, plumbing, electrical, and HVAC update years.")
  }

  warnings.push("Missing public-record data means unknown, not no.")
  warnings.push("Final underwriting truth must be verified with the insured and carrier guidelines.")

  return warnings
}

export function buildPrefillRows(profile: InsurancePropertyProfile) {
  return [
    { label: "Year Built", value: valueOrUnknown(profile.property.yearBuilt as number | undefined), confidence: profile.property.yearBuilt ? "public record" : "unknown" },
    { label: "Living Area", value: formatSquareFeet(profile.property.squareFootage), confidence: profile.property.squareFootage ? "public record" : "unknown" },
    { label: "Roof Type", value: valueOrUnknown(profile.construction.roofType as string | undefined), confidence: profile.construction.roofType ? "needs verification" : "unknown" },
    { label: "Exterior", value: valueOrUnknown(profile.construction.exteriorType as string | undefined), confidence: profile.construction.exteriorType ? "needs verification" : "unknown" },
    { label: "Heating", value: valueOrUnknown(profile.construction.heatingType as string | undefined), confidence: profile.construction.heatingType ? "needs verification" : "unknown" },
    { label: "Cooling", value: valueOrUnknown(profile.construction.coolingType as string | undefined), confidence: profile.construction.coolingType ? "needs verification" : "unknown" },
    { label: "Garage", value: yesNoUnknownLabel(profile.exposures.garage), confidence: profile.exposures.garage === "unknown" ? "unknown" : "public record" },
    { label: "Pool", value: yesNoUnknownLabel(profile.exposures.pool), confidence: profile.exposures.pool === "unknown" ? "unknown" : "public record" },
    { label: "Owner Occupied", value: yesNoUnknownLabel(profile.ownership.ownerOccupied), confidence: profile.ownership.ownerOccupied === "unknown" ? "unknown" : "needs verification" }
  ]
}

export function buildSummary(profile: InsurancePropertyProfile): string {
  return [
    "Property Risk Copilot Summary",
    `Address: ${valueOrUnknown(profile.address.formattedAddress as string | undefined)}`,
    `Property Type: ${valueOrUnknown(profile.property.propertyType as string | undefined)}`,
    `Year Built: ${valueOrUnknown(profile.property.yearBuilt as number | undefined)}`,
    `Living Area: ${formatSquareFeet(profile.property.squareFootage)}`,
    `Roof Type: ${valueOrUnknown(profile.construction.roofType as string | undefined)}`,
    `Pool: ${yesNoUnknownLabel(profile.exposures.pool)}`,
    `Owner Occupied: ${yesNoUnknownLabel(profile.ownership.ownerOccupied)}`,
    `Market Value: ${formatCurrency(profile.marketValue?.price)}`,
    profile.realEstateContext?.latestListing
      ? `Latest Listing Context: ${valueOrUnknown(profile.realEstateContext.latestListing.status)} · ${formatCurrency(profile.realEstateContext.latestListing.price)}`
      : "Latest Listing Context: Unknown",
    "",
    "Missing / Verify:",
    ...profile.missingQuestions.map((question) => `- ${question}`),
    "",
    "Warnings:",
    ...profile.warnings.map((warning) => `- ${warning}`)
  ].join("\n")
}
