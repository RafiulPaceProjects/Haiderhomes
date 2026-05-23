import { insurancePropertyProfileSchema } from "./validation"

describe("validation", () => {
  it("should validate a complete profile", () => {
    const validProfile = {
      address: { city: "Anytown" },
      property: { yearBuilt: 1990 },
      construction: { roofType: "Shingle" },
      exposures: { pool: "no" },
      ownership: { ownerOccupied: "yes" },
      legal: {},
      sale: {},
      missingQuestions: [],
      warnings: []
    }
    const result = insurancePropertyProfileSchema.safeParse(validProfile)
    expect(result.success).toBe(true)
  })

  it("should fail on invalid enum values", () => {
    const invalidProfile = {
      address: {},
      property: {},
      construction: {},
      exposures: { pool: "maybe" },
      ownership: {},
      legal: {},
      sale: {},
      missingQuestions: [],
      warnings: []
    }
    const result = insurancePropertyProfileSchema.safeParse(invalidProfile)
    expect(result.success).toBe(false)
  })
})
