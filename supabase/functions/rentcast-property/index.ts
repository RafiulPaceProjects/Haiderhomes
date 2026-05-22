// Layer: Edge Function
// Purpose: Proxies RentCast property-record lookup with the API key kept server-side.
// Do not normalize into UI state or expose the RentCast API key in this file.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { fetchRentCastProperty } from "../_shared/providers.ts"

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const address = new URL(request.url).searchParams.get("address")

  if (!address) {
    return jsonResponse({ error: "address is required." }, 400)
  }

  return jsonResponse(await fetchRentCastProperty(address, Deno.env.get("RENTCAST_API_KEY")))
})
