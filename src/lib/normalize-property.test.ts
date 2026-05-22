import { normalizeProperty } from "./normalize-property"
import type { RawPropertyRecord } from "./types"

describe("normalizeProperty", () => {
  it("should correctly map raw fields to the insurance property profile", () => {
    const raw: RawPropertyRecord = {
      formattedAddress: "123 Maple St, Anytown, CA 90210",
      city: "Anytown",
      state: "CA",
      zipCode: "90210",
      propertyType: "Single Family",
      bedrooms: 3,
      bathrooms: 2,
      squareFootage: 1500,
      yearBuilt: 1990,
      garage: true,
      garageSpaces: 2,
      pool: false,
      fireplace: true,
      ownerOccupied: true
    }

    const profile = normalizeProperty(raw)

    expect(profile.address.city).toBe("Anytown")
    expect(profile.property.bedrooms).toBe(3)
    expect(profile.exposures.garage).toBe("yes")
    expect(profile.exposures.pool).toBe("no")
    expect(profile.exposures.fireplace).toBe("yes")
    expect(profile.ownership.ownerOccupied).toBe("yes")
  })

  it("should handle unknown values gracefully", () => {
    const raw: RawPropertyRecord = {}
    const profile = normalizeProperty(raw)

    expect(profile.exposures.garage).toBe("unknown")
    expect(profile.exposures.pool).toBe("unknown")
    expect(profile.exposures.fireplace).toBe("unknown")
    expect(profile.ownership.ownerOccupied).toBe("unknown")
  })
})
