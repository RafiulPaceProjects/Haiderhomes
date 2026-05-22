// Layer: Edge Function
// Purpose: Orchestrates live property research through RentCast, FEMA, USGS, normalization, and compact persistence.
// Do not expose provider secrets, return service-role keys, or invent missing underwriting answers in this file.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4"
import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { normalizeResearchResult } from "../_shared/property.ts"
import {
  fetchFemaDisasters,
  fetchRentCastAvm,
  fetchRentCastProperty,
  fetchUsgsEarthquakes
} from "../_shared/providers.ts"

type SearchRequest = {
  address?: string
}

function validateRequest(body: SearchRequest): string | null {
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

  let body: SearchRequest

  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: "Invalid JSON body." }, 400)
  }

  const address = validateRequest(body)

  if (!address) {
    return jsonResponse({ error: "Address is required." }, 400)
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  const supabase = supabaseUrl && serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null

  // 1. Check for cached result (last 24 hours)
  if (supabase) {
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { data: cached } = await supabase
      .from("property_searches")
      .select("profile, provider_statuses, missing_questions, warnings, id")
      .eq("searched_address", address)
      .gt("created_at", twentyFourHoursAgo)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (cached) {
      return jsonResponse({
        profile: cached.profile,
        providerResults: cached.provider_statuses,
        missingQuestions: cached.missing_questions,
        warnings: cached.warnings,
        summaryText: "Property Risk Copilot Summary (Cached)",
        searchId: cached.id,
        mode: "live-cached"
      })
    }
  }

  const rentCastApiKey = Deno.env.get("RENTCAST_API_KEY")
  const propertyResult = await fetchRentCastProperty(address, rentCastApiKey)
  const property = propertyResult.status === "success" ? propertyResult.data as Record<string, any> : null
  const avmResult = property ? await fetchRentCastAvm(property.formattedAddress ?? address, rentCastApiKey) : await fetchRentCastAvm(address, rentCastApiKey)
  const avm = avmResult.status === "success" ? avmResult.data as Record<string, unknown> : null
  const [femaResult, usgsResult] = await Promise.all([
    fetchFemaDisasters(property?.state, property?.county),
    fetchUsgsEarthquakes(property?.latitude, property?.longitude)
  ])
  const fema = Array.isArray(femaResult.data) ? femaResult.data : []
  const usgs = Array.isArray(usgsResult.data) ? usgsResult.data : []
  const normalized = normalizeResearchResult(property, avm, fema, usgs, address)
  const providerResults = [propertyResult, avmResult, femaResult, usgsResult]
  let searchId: string | undefined

  if (supabase) {
    const { data, error } = await supabase
      .from("property_searches")
      .insert({
        searched_address: address,
        profile: normalized.profile,
        provider_statuses: providerResults.map(({ provider, operation, status, warnings, retrievedAt }) => ({
          provider,
          operation,
          status,
          warnings,
          retrievedAt
        })),
        missing_questions: normalized.missingQuestions,
        warnings: normalized.warnings
      })
      .select("id")
      .single()

    if (!error) {
      searchId = data.id
    }
  }

  return jsonResponse({
    ...normalized,
    providerResults,
    searchId,
    mode: "live"
  })
})
