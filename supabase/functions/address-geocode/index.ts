// Layer: Edge Function
// Purpose: Looks up normalized address candidates through backend-only geocoding.
// Do not expose Google API keys or use geocoding results as property facts.

import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { fetchGoogleAddressGeocode } from "../_shared/providers.ts"

type AddressGeocodeRequest = {
  address?: string
}

function validateRequest(body: AddressGeocodeRequest): string | null {
  if (!body.address || typeof body.address !== "string" || body.address.trim().length < 5) {
    return null
  }

  return body.address.trim()
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405)
  }

  let body: AddressGeocodeRequest

  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400)
  }

  const address = validateRequest(body)

  if (!address) {
    return jsonResponse({ error: "Address is required." }, 400)
  }

  const geocodeResult = await fetchGoogleAddressGeocode(address, Deno.env.get("GOOGLE_MAPS_API_KEY"))

  return jsonResponse({
    suggestions: geocodeResult.data ?? [],
    providerResult: geocodeResult
  })
})
