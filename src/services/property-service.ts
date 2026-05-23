// Layer: Service
// Purpose: Coordinates property lookup, normalization, and ACORD-style prefill generation.
// Do not render UI or make direct vendor calls outside dedicated provider services in this file.

import { ACORD_PREFILL_LABELS } from "~/lib/constants"
import { allowsMockFallback, hasLiveBackendConfig, invokePropertySearch } from "~/lib/api-client"
import { normalizeProperty } from "~/lib/normalize-property"
import type {
  AcordPrefillRow,
  InsurancePropertyProfile,
  PropertyResearchResult,
  ProviderResult
} from "~/lib/types"
import { buildCopyableSummary } from "~/utils/copy"
import { formatSquareFeet } from "~/utils/format"
import { valueOrUnknown, yesNoUnknownLabel } from "~/utils/unknown"
import { getMockPropertyByAddress } from "./mock-property-service"

function buildPrefillRows(profile: InsurancePropertyProfile): AcordPrefillRow[] {
  return [
    {
      label: ACORD_PREFILL_LABELS.yearBuilt,
      value: valueOrUnknown(profile.property.yearBuilt),
      confidence: profile.property.yearBuilt ? "public record" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.squareFootage,
      value: formatSquareFeet(profile.property.squareFootage),
      confidence: profile.property.squareFootage ? "public record" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.roofType,
      value: valueOrUnknown(profile.construction.roofType),
      confidence: profile.construction.roofType ? "needs verification" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.exteriorType,
      value: valueOrUnknown(profile.construction.exteriorType),
      confidence: profile.construction.exteriorType ? "needs verification" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.heatingType,
      value: valueOrUnknown(profile.construction.heatingType),
      confidence: profile.construction.heatingType ? "needs verification" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.coolingType,
      value: valueOrUnknown(profile.construction.coolingType),
      confidence: profile.construction.coolingType ? "needs verification" : "unknown"
    },
    {
      label: ACORD_PREFILL_LABELS.garage,
      value: yesNoUnknownLabel(profile.exposures.garage),
      confidence: profile.exposures.garage === "unknown" ? "unknown" : "public record"
    },
    {
      label: ACORD_PREFILL_LABELS.pool,
      value: yesNoUnknownLabel(profile.exposures.pool),
      confidence: profile.exposures.pool === "unknown" ? "unknown" : "public record"
    },
    {
      label: ACORD_PREFILL_LABELS.ownerOccupied,
      value: yesNoUnknownLabel(profile.ownership.ownerOccupied),
      confidence: profile.ownership.ownerOccupied === "unknown" ? "unknown" : "needs verification"
    }
  ]
}

function getMockProviderResults(): ProviderResult[] {
  const retrievedAt = new Date().toISOString()

  return [
    {
      provider: "mock",
      operation: "property_lookup",
      status: "mock",
      warnings: ["Using local mock property data. No live providers were called."],
      retrievedAt
    },
    {
      provider: "mock",
      operation: "value_estimate",
      status: "mock",
      warnings: ["Using local mock market value context."],
      retrievedAt
    }
  ]
}

async function searchMockProperty(address: string): Promise<PropertyResearchResult> {
  const rawProperty = await getMockPropertyByAddress(address)
  const profile = normalizeProperty(rawProperty)
  const prefillRows = buildPrefillRows(profile)

  return {
    profile,
    prefillRows,
    providerResults: getMockProviderResults(),
    missingQuestions: profile.missingQuestions,
    warnings: profile.warnings,
    summaryText: buildCopyableSummary(profile),
    mode: "mock"
  }
}

export async function searchProperty(address: string): Promise<PropertyResearchResult> {
  if (!hasLiveBackendConfig()) {
    if (!allowsMockFallback()) {
      throw new Error("Live backend is not configured and mock fallback is disabled.")
    }

    return searchMockProperty(address)
  }

  try {
    return await invokePropertySearch(address)
  } catch (error) {
    if (!allowsMockFallback()) {
      throw error
    }

    const mockResult = await searchMockProperty(address)
    const message = error instanceof Error ? error.message : "Live backend request failed."

    return {
      ...mockResult,
      providerResults: [
        {
          provider: "supabase",
          operation: "property_search",
          status: "network_error",
          warnings: [`Live backend unavailable: ${message}`],
          retrievedAt: new Date().toISOString()
        },
        ...mockResult.providerResults
      ]
    }
  }
}
