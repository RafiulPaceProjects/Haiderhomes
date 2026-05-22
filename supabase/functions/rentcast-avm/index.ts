// Layer: Edge Function
// Purpose: Proxies RentCast AVM lookup with the API key kept server-side.
// Do not treat AVM market value as replacement cost or Coverage A in this file.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { fetchRentCastAvm } from "../_shared/providers.ts"

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  const address = new URL(request.url).searchParams.get("address")

  if (!address) {
    return jsonResponse({ error: "address is required." }, 400)
  }

  return jsonResponse(await fetchRentCastAvm(address, Deno.env.get("RENTCAST_API_KEY")))
})
