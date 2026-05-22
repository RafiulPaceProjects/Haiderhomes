import { deriveMissingQuestions, deriveWarnings } from "./insurance-rules"
import type { InsurancePropertyProfile, RawPropertyRecord } from "./types"

describe("insurance-rules", () => {
  const baseProfile: InsurancePropertyProfile = {
    address: {},
    property: {},
    construction: {},
    exposures: { garage: "unknown", pool: "unknown", fireplace: "unknown" },
    ownership: { ownerOccupied: "unknown" },
    legal: {},
    sale: {},
    missingQuestions: [],
    warnings: []
  }

  const baseRaw: RawPropertyRecord = {}

  describe("deriveMissingQuestions", () => {
    it("should flag missing basic info", () => {
      const questions = deriveMissingQuestions(baseProfile, baseRaw)
      expect(questions).toContain("Confirm roof type.")
      expect(questions).toContain("Confirm whether the property has a pool.")
    })

    it("should not flag questions when data is present", () => {
      const profile: InsurancePropertyProfile = {
        ...baseProfile,
        construction: { roofType: "Shingle" },
        exposures: { ...baseProfile.exposures, pool: "no" }
      }
      const raw: RawPropertyRecord = { roofUpdateYear: 2020 }
      const questions = deriveMissingQuestions(profile, raw)
      expect(questions).not.toContain("Confirm roof type.")
      expect(questions).not.toContain("Confirm whether the property has a pool.")
    })
  })

  describe("deriveWarnings", () => {
    it("should flag old homes", () => {
      const profile: InsurancePropertyProfile = {
        ...baseProfile,
        property: { yearBuilt: 1950 }
      }
      const warnings = deriveWarnings(profile)
      expect(warnings).toContain("Older homes usually require verified roof, plumbing, electrical, and HVAC update years.")
    })
  })
})
