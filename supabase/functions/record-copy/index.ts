// Layer: Edge Function
// Purpose: Records when an agent copies a summary for a persisted property search.
// Do not expose service-role credentials or mutate provider payloads in this file.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4"
import { corsHeaders, jsonResponse } from "../_shared/cors.ts"

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders })
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405)
  }

  const { searchId } = await request.json().catch(() => ({ searchId: null }))

  if (!searchId || typeof searchId !== "string") {
    return jsonResponse({ error: "searchId is required." }, 400)
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse({ error: "Supabase service role is not configured." }, 500)
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)
  const { error } = await supabase
    .from("property_searches")
    .update({ copied_summary_at: new Date().toISOString() })
    .eq("id", searchId)

  if (error) {
    return jsonResponse({ error: error.message }, 500)
  }

  return jsonResponse({ ok: true })
})
