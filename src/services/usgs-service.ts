// Layer: Service
// Purpose: Reserves the future USGS earthquake-history integration point.
// Do not use earthquake history as earthquake insurance eligibility or approval.

export async function fetchUsgsEarthquakeContext(): Promise<never> {
  throw new Error("USGS integration is not enabled. Mock risk context is empty for now.")
}
