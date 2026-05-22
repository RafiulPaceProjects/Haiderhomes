// Layer: Edge Function
// Purpose: Proxies USGS earthquake event-history context around a property location.
// Do not convert earthquake events into carrier eligibility or structural vulnerability in this file.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { fetchUsgsEarthquakes } from "../_shared/providers.ts"

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const url = new URL(request.url)
  const latitude = Number(url.searchParams.get("latitude"))
  const longitude = Number(url.searchParams.get("longitude"))

  return jsonResponse(await fetchUsgsEarthquakes(latitude, longitude))
})
