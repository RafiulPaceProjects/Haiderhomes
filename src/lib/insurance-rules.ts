// Layer: Insurance Rules
// Purpose: Derives underwriting questions and warnings from normalized property facts.
// Do not call APIs, mutate source records, or invent missing answers in this file.

import type { InsurancePropertyProfile, RawPropertyRecord } from "./types"

export function deriveMissingQuestions(
  profile: InsurancePropertyProfile,
  raw: RawPropertyRecord
): string[] {
  const questions: string[] = []

  if (!profile.construction.roofType) {
    questions.push("Confirm roof type.")
  }

  if (!raw.roofUpdateYear) {
    questions.push("Confirm roof update or replacement year.")
  }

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

export function deriveWarnings(profile: InsurancePropertyProfile): string[] {
  const warnings: string[] = []

  if (profile.marketValue?.price) {
    warnings.push("Market value is not Coverage A. Use an RCE/manual estimator for replacement cost.")
  }

  if (profile.property.yearBuilt && profile.property.yearBuilt < 1980) {
    warnings.push("Older homes usually require verified roof, plumbing, electrical, and HVAC update years.")
  }

  warnings.push("Missing public-record data means unknown, not no.")
  warnings.push("Final underwriting truth must be verified with the insured and carrier guidelines.")

  return warnings
}
