// Layer: Validation
// Purpose: Validates normalized insurance-facing structures with Zod.
// Do not normalize vendor payloads or call external services from this file.

import * as z from "zod"

const yesNoUnknownSchema = z.enum(["yes", "no", "unknown"])

export const insurancePropertyProfileSchema = z.object({
  address: z.object({
    formattedAddress: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    county: z.string().optional(),
    latitude: z.number().optional(),
    longitude: z.number().optional()
  }),
  property: z.object({
    propertyType: z.string().optional(),
    bedrooms: z.number().optional(),
    bathrooms: z.number().optional(),
    squareFootage: z.number().optional(),
    lotSize: z.number().optional(),
    yearBuilt: z.number().optional(),
    unitCount: z.number().optional(),
    floorCount: z.number().optional()
  }),
  construction: z.object({
    roofType: z.string().optional(),
    exteriorType: z.string().optional(),
    foundationType: z.string().optional(),
    heatingType: z.string().optional(),
    coolingType: z.string().optional()
  }),
  exposures: z.object({
    garage: yesNoUnknownSchema.optional(),
    garageSpaces: z.number().optional(),
    garageType: z.string().optional(),
    pool: yesNoUnknownSchema.optional(),
    poolType: z.string().optional(),
    fireplace: yesNoUnknownSchema.optional()
  }),
  ownership: z.object({
    ownerNames: z.array(z.string()).optional(),
    ownerType: z.string().optional(),
    ownerOccupied: yesNoUnknownSchema.optional()
  }),
  legal: z.object({
    assessorID: z.string().optional(),
    legalDescription: z.string().optional(),
    zoning: z.string().optional()
  }),
  sale: z.object({
    lastSaleDate: z.string().optional(),
    lastSalePrice: z.number().optional()
  }),
  marketValue: z
    .object({
      price: z.number().optional(),
      priceRangeLow: z.number().optional(),
      priceRangeHigh: z.number().optional(),
      comparables: z.array(z.unknown()).optional()
    })
    .optional(),
  riskContext: z
    .object({
      fema: z.array(z.record(z.unknown())).optional(),
      usgs: z.array(z.record(z.unknown())).optional()
    })
    .optional(),
  missingQuestions: z.array(z.string()),
  warnings: z.array(z.string())
})
