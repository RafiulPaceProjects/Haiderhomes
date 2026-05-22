// Layer: Service
// Purpose: Reserves future replacement-cost-estimator and value-provider orchestration.
// Do not treat market value as replacement cost or create Coverage A estimates here yet.

export async function fetchReplacementCostEstimate(): Promise<never> {
  throw new Error("Replacement cost integration is not enabled.")
}
