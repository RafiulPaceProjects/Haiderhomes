// Layer: Shared Domain
// Purpose: Applies agent-confirmed underwriting facts over provider prefill candidates.
// Do not call APIs, persist data, or alter original provider payloads in this file.

import { ACORD_PREFILL_LABELS } from "./constants"
import type { AcordPrefillRow, AgentVerification, YesNoUnknown } from "./types"

function yesNoUnknownLabel(value: YesNoUnknown): string {
  if (value === "yes") {
    return "Yes"
  }

  if (value === "no") {
    return "No"
  }

  return "Unknown"
}

function hasValue(value: string | undefined): value is string {
  return Boolean(value?.trim())
}

export function applyAgentVerification(rows: AcordPrefillRow[], verification: AgentVerification): AcordPrefillRow[] {
  const nextRows = rows.map((row) => {
    if (row.label === ACORD_PREFILL_LABELS.roofType && hasValue(verification.roofType)) {
      return { ...row, value: verification.roofType, confidence: "confirmed" as const }
    }

    if (row.label === ACORD_PREFILL_LABELS.coolingType && hasValue(verification.coolingType)) {
      return { ...row, value: verification.coolingType, confidence: "confirmed" as const }
    }

    if (row.label === ACORD_PREFILL_LABELS.pool && verification.pool && verification.pool !== "unknown") {
      return { ...row, value: yesNoUnknownLabel(verification.pool), confidence: "confirmed" as const }
    }

    if (row.label === ACORD_PREFILL_LABELS.ownerOccupied && verification.ownerOccupied && verification.ownerOccupied !== "unknown") {
      return { ...row, value: yesNoUnknownLabel(verification.ownerOccupied), confidence: "confirmed" as const }
    }

    return row
  })

  if (hasValue(verification.roofUpdateYear)) {
    const roofIndex = nextRows.findIndex((row) => row.label === ACORD_PREFILL_LABELS.roofType)
    const roofUpdateRow = {
      label: "Roof Updated",
      value: verification.roofUpdateYear,
      confidence: "confirmed" as const
    }

    if (roofIndex >= 0) {
      nextRows.splice(roofIndex + 1, 0, roofUpdateRow)
    } else {
      nextRows.push(roofUpdateRow)
    }
  }

  return nextRows
}

export function filterResolvedMissingQuestions(questions: string[], verification: AgentVerification): string[] {
  return questions.filter((question) => {
    const normalized = question.toLowerCase()

    if (hasValue(verification.roofType) && normalized.includes("roof type")) {
      return false
    }

    if (hasValue(verification.roofUpdateYear) && normalized.includes("roof update")) {
      return false
    }

    if (hasValue(verification.coolingType) && normalized.includes("cooling")) {
      return false
    }

    if (verification.pool && verification.pool !== "unknown" && normalized.includes("pool")) {
      return false
    }

    if (verification.ownerOccupied && verification.ownerOccupied !== "unknown" && normalized.includes("owner occupied")) {
      return false
    }

    return true
  })
}

export function buildAgentVerificationSummary(verification: AgentVerification): string[] {
  const lines: string[] = []

  if (hasValue(verification.roofType)) {
    lines.push(`Roof Type: ${verification.roofType} (agent verified)`)
  }

  if (hasValue(verification.roofUpdateYear)) {
    lines.push(`Roof Updated: ${verification.roofUpdateYear} (agent verified)`)
  }

  if (hasValue(verification.coolingType)) {
    lines.push(`Cooling: ${verification.coolingType} (agent verified)`)
  }

  if (verification.pool && verification.pool !== "unknown") {
    lines.push(`Pool: ${yesNoUnknownLabel(verification.pool)} (agent verified)`)
  }

  if (verification.ownerOccupied && verification.ownerOccupied !== "unknown") {
    lines.push(`Owner Occupied: ${yesNoUnknownLabel(verification.ownerOccupied)} (agent verified)`)
  }

  return lines
}
