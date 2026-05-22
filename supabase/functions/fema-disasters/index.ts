// Layer: Edge Function
// Purpose: Proxies FEMA OpenFEMA disaster-declaration context by state and county.
// Do not convert disaster declarations into flood-zone or property-loss answers in this file.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { fetchFemaDisasters } from "../_shared/providers.ts"

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const url = new URL(request.url)
  const state = url.searchParams.get("state") ?? undefined
  const county = url.searchParams.get("county") ?? undefined

  return jsonResponse(await fetchFemaDisasters(state, county))
})
