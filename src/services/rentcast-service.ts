// Layer: Service
// Purpose: Reserves the future integration point for RentCast property and AVM data.
// Do not place API keys in the extension or call RentCast directly until a backend proxy exists.

export async function fetchRentCastProperty(): Promise<never> {
  throw new Error("RentCast integration is not enabled. Use mock-property-service for now.")
}
