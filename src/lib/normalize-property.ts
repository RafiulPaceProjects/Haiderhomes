// Layer: Normalization
// Purpose: Converts raw property API-style data into InsurancePropertyProfile.
// Do not call external APIs from this file. Keep it pure and testable.

import { insurancePropertyProfileSchema } from "./validation"
import { deriveMissingQuestions, deriveWarnings } from "./insurance-rules"
import type {
  InsurancePropertyProfile,
  RawPropertyRecord,
  RentCastAvmValue,
  RentCastPropertyRecord,
  YesNoUnknown
} from "./types"

function booleanToYesNoUnknown(value: boolean | undefined): YesNoUnknown {
  if (value === true) {
    return "yes"
  }

  if (value === false) {
    return "no"
  }

  return "unknown"
}

function garageFromValues(garage: boolean | undefined, spaces: number | undefined): YesNoUnknown {
  if (garage !== undefined) {
    return booleanToYesNoUnknown(garage)
  }

  if (typeof spaces !== "number") {
    return "unknown"
  }

  return spaces > 0 ? "yes" : "no"
}

export function normalizeProperty(raw: RawPropertyRecord): InsurancePropertyProfile {
  const profile: InsurancePropertyProfile = {
    address: {
      formattedAddress: raw.formattedAddress,
      city: raw.city,
      state: raw.state,
      zipCode: raw.zipCode,
      county: raw.county,
      latitude: raw.latitude,
      longitude: raw.longitude
    },
    property: {
      propertyType: raw.propertyType,
      bedrooms: raw.bedrooms,
      bathrooms: raw.bathrooms,
      squareFootage: raw.squareFootage,
      lotSize: raw.lotSize,
      yearBuilt: raw.yearBuilt
    },
    construction: {
      roofType: raw.roofType,
      exteriorType: raw.exteriorType,
      foundationType: raw.foundationType,
      heatingType: raw.heatingType,
      coolingType: raw.coolingType
    },
    exposures: {
      garage: garageFromValues(raw.garage, raw.garageSpaces),
      garageSpaces: raw.garageSpaces,
      garageType: raw.garageType,
      pool: booleanToYesNoUnknown(raw.pool),
      poolType: raw.poolType,
      fireplace: booleanToYesNoUnknown(raw.fireplace)
    },
    ownership: {
      ownerNames: raw.ownerNames,
      ownerType: raw.ownerType,
      ownerOccupied: booleanToYesNoUnknown(raw.ownerOccupied)
    },
    legal: {
      assessorID: raw.assessorID,
      legalDescription: raw.legalDescription,
      zoning: raw.zoning
    },
    sale: {
      lastSaleDate: raw.lastSaleDate,
      lastSalePrice: raw.lastSalePrice
    },
    marketValue: raw.marketValue,
    riskContext: {
      fema: raw.riskContext?.fema ?? [],
      usgs: raw.riskContext?.usgs ?? []
    },
    missingQuestions: [],
    warnings: []
  }

  profile.missingQuestions = deriveMissingQuestions(profile, raw)
  profile.warnings = deriveWarnings(profile)

  return insurancePropertyProfileSchema.parse(profile)
}

export function rentCastPropertyToRawRecord(
  property: RentCastPropertyRecord,
  avm?: RentCastAvmValue,
  riskContext?: RawPropertyRecord["riskContext"]
): RawPropertyRecord {
  return {
    formattedAddress: property.formattedAddress,
    city: property.city,
    state: property.state,
    zipCode: property.zipCode,
    county: property.county,
    latitude: property.latitude,
    longitude: property.longitude,
    propertyType: property.propertyType,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    squareFootage: property.squareFootage,
    lotSize: property.lotSize,
    yearBuilt: property.yearBuilt,
    roofType: property.features?.roofType,
    exteriorType: property.features?.exteriorType,
    foundationType: property.features?.foundationType,
    heatingType: property.features?.heatingType,
    coolingType: property.features?.coolingType,
    garage: property.features?.garage,
    garageSpaces: property.features?.garageSpaces,
    garageType: property.features?.garageType,
    pool: property.features?.pool,
    poolType: property.features?.poolType,
    fireplace: property.features?.fireplace,
    ownerNames: property.owner?.names,
    ownerType: property.owner?.type,
    ownerOccupied: property.ownerOccupied,
    assessorID: property.assessorID,
    legalDescription: property.legalDescription,
    zoning: property.zoning,
    lastSaleDate: property.lastSaleDate,
    lastSalePrice: property.lastSalePrice,
    marketValue: avm,
    riskContext
  }
}
