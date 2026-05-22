// Layer: Utility
// Purpose: Builds and copies plain-language property summaries for agent workflows.
// Do not fetch data, mutate property profiles, or hide unknown fields in this file.

import type { InsurancePropertyProfile } from "~/lib/types"
import { formatCurrency, formatSquareFeet } from "./format"
import { valueOrUnknown, yesNoUnknownLabel } from "./unknown"

export function buildCopyableSummary(profile: InsurancePropertyProfile): string {
  return [
    `Property Risk Copilot Summary`,
    `Address: ${valueOrUnknown(profile.address.formattedAddress)}`,
    `Property Type: ${valueOrUnknown(profile.property.propertyType)}`,
    `Year Built: ${valueOrUnknown(profile.property.yearBuilt)}`,
    `Living Area: ${formatSquareFeet(profile.property.squareFootage)}`,
    `Roof Type: ${valueOrUnknown(profile.construction.roofType)}`,
    `Pool: ${yesNoUnknownLabel(profile.exposures.pool)}`,
    `Owner Occupied: ${yesNoUnknownLabel(profile.ownership.ownerOccupied)}`,
    `Market Value: ${formatCurrency(profile.marketValue?.price)}`,
    ``,
    `Missing / Verify:`,
    ...profile.missingQuestions.map((question) => `- ${question}`),
    ``,
    `Warnings:`,
    ...profile.warnings.map((warning) => `- ${warning}`)
  ].join("\n")
}

export async function copyText(text: string): Promise<void> {
  await navigator.clipboard.writeText(text)
}
