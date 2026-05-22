// Layer: Service
// Purpose: Reserves the future FEMA/OpenFEMA disaster-context integration point.
// Do not use FEMA disaster history as an exact flood-zone determination.

export async function fetchFemaDisasterContext(): Promise<never> {
  throw new Error("FEMA integration is not enabled. Mock risk context is empty for now.")
}
