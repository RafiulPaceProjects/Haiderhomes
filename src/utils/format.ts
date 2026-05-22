// Layer: Utility
// Purpose: Formats numbers, currency, dates, and property values for compact UI display.
// Do not perform normalization, API access, or underwriting decisions in this file.

import { UNKNOWN_LABEL } from "~/lib/constants"

export function formatNumber(value: number | undefined): string {
  return typeof value === "number" ? new Intl.NumberFormat("en-US").format(value) : UNKNOWN_LABEL
}

export function formatCurrency(value: number | undefined): string {
  return typeof value === "number"
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
      }).format(value)
    : UNKNOWN_LABEL
}

export function formatSquareFeet(value: number | undefined): string {
  return typeof value === "number" ? `${formatNumber(value)} sq ft` : UNKNOWN_LABEL
}

export function formatDate(value: string | undefined): string {
  if (!value) {
    return UNKNOWN_LABEL
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-US")
}
