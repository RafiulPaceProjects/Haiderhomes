// Layer: Shared Constants
// Purpose: Stores display labels and stable project constants used by multiple layers.
// Do not put secrets, API keys, or environment-specific configuration in this file.

export const APP_NAME = "Property Risk Copilot"

export const UNKNOWN_LABEL = "Unknown"

export const SAMPLE_SEARCH_ADDRESS = "742 Evergreen Terrace, Springfield, IL 62704"

export const ACORD_PREFILL_LABELS = {
  yearBuilt: "Year Built",
  squareFootage: "Living Area",
  roofType: "Roof Type",
  exteriorType: "Exterior",
  heatingType: "Heating",
  coolingType: "Cooling",
  garage: "Garage",
  pool: "Pool",
  ownerOccupied: "Owner Occupied"
} as const
