// Layer: Utility
// Purpose: Formats nullable or optional values without pretending missing data is false.
// Do not add insurance rules or vendor-specific assumptions in this file.

import { UNKNOWN_LABEL } from "~/lib/constants"
import type { YesNoUnknown } from "~/lib/types"

export function valueOrUnknown(value: string | number | undefined | null): string {
  if (value === undefined || value === null || value === "") {
    return UNKNOWN_LABEL
  }

  return String(value)
}

export function yesNoUnknownLabel(value: YesNoUnknown | undefined): string {
  if (value === "yes") {
    return "Yes"
  }

  if (value === "no") {
    return "No"
  }

  return UNKNOWN_LABEL
}
