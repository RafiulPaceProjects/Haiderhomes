// Layer: Mock API
// Purpose: Provides realistic local property data while live integrations are not connected.
// Do not call network services or insert secrets in this file.

import type { RawPropertyRecord } from "~/lib/types"

export async function getMockPropertyByAddress(address: string): Promise<RawPropertyRecord> {
  const formattedAddress = address.trim() || "742 Evergreen Terrace, Springfield, IL 62704"

  return {
    formattedAddress,
    city: "Springfield",
    state: "IL",
    zipCode: "62704",
    county: "Sangamon",
    latitude: 39.7817,
    longitude: -89.6501,
    propertyType: "Single Family Residential",
    bedrooms: 4,
    bathrooms: 2.5,
    squareFootage: 2180,
    lotSize: 9148,
    yearBuilt: 1978,
    roofType: "Asphalt shingle",
    exteriorType: "Brick veneer / siding",
    foundationType: "Basement",
    heatingType: "Forced air",
    garageSpaces: 2,
    garageType: "Attached",
    fireplace: true,
    ownerNames: ["Sample Homeowner"],
    ownerType: "Individual",
    assessorID: "14-33.0-000-001",
    legalDescription: "Sample subdivision lot 12 block 4",
    zoning: "Residential",
    lastSaleDate: "2018-06-15",
    lastSalePrice: 286000,
    marketValue: {
      price: 342000,
      priceRangeLow: 326000,
      priceRangeHigh: 361000,
      comparables: []
    }
  }
}
