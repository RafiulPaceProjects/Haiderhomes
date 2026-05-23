// Layer: Edge Function
// Purpose: Orchestrates live property research through RentCast, FEMA, USGS, normalization, and compact persistence.
// Do not expose provider secrets, return service-role keys, or invent missing underwriting answers in this file.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4"
import { corsHeaders, jsonResponse } from "../_shared/cors.ts"
import { buildPrefillRows, buildSummary, normalizeResearchResult } from "../_shared/property.ts"
import { runPropertyResearchOrchestrator } from "../_shared/research-orchestrator.ts"

type SearchRequest = {
  address?: string
  searchDepth?: "low_cost" | "deep"
  includeZillow?: boolean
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
        prefillRows: buildPrefillRows(cached.profile),
        providerResults: cached.provider_statuses,
        missingQuestions: cached.missing_questions,
        warnings: cached.warnings,
        summaryText: buildSummary(cached.profile),
        searchId: cached.id,
        mode: "live"
      })
    }
  }

  const research = await runPropertyResearchOrchestrator(address, {
    googleMapsApiKey: Deno.env.get("GOOGLE_MAPS_API_KEY"),
    rentCastApiKey: Deno.env.get("RENTCAST_API_KEY"),
    zillowCompatibleApiKey: Deno.env.get("ZILLOW_COMPATIBLE_API_KEY"),
    zillowCompatibleBaseUrl: Deno.env.get("ZILLOW_COMPATIBLE_BASE_URL"),
    enableZillowCompatibleLookup: body.includeZillow === true || Deno.env.get("ENABLE_ZILLOW_COMPATIBLE_LOOKUP") === "true",
    searchDepth: body.searchDepth ?? (Deno.env.get("REAL_ESTATE_SEARCH_DEPTH") === "deep" ? "deep" : "low_cost")
  })
  const normalized = normalizeResearchResult(research.property, research.avm, research.fema, research.usgs, research.lookupAddress, {
    latestListing: research.latestListing,
    searchHints: research.searchHints
  })
  const providerResults = research.providerResults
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
