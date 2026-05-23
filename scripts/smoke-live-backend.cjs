#!/usr/bin/env node

const supabaseUrl = process.env.PLASMO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const anonKey = process.env.PLASMO_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY
const address = process.env.QA_SMOKE_ADDRESS || "742 Evergreen Terrace, Springfield, IL 62704"

function fail(message) {
  console.error(`[smoke-live-backend] ${message}`)
  process.exit(1)
}

if (!supabaseUrl || !anonKey) {
  fail("Set PLASMO_PUBLIC_SUPABASE_URL and PLASMO_PUBLIC_SUPABASE_ANON_KEY before running.")
}

async function main() {
  const endpoint = new URL("/functions/v1/property-search", supabaseUrl)
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${anonKey}`,
      apikey: anonKey,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ address })
  })

  if (!response.ok) {
    const body = await response.text()
    fail(`property-search returned HTTP ${response.status}: ${body}`)
  }

  const data = await response.json()
  const requiredKeys = ["profile", "prefillRows", "providerResults", "missingQuestions", "warnings", "summaryText", "mode"]
  const missingKeys = requiredKeys.filter((key) => !(key in data))

  if (missingKeys.length > 0) {
    fail(`property-search response is missing: ${missingKeys.join(", ")}`)
  }

  if (!Array.isArray(data.prefillRows) || data.prefillRows.length === 0) {
    fail("property-search returned no prefill rows.")
  }

  if (!Array.isArray(data.providerResults) || data.providerResults.length === 0) {
    fail("property-search returned no provider results.")
  }

  if (data.mode !== "live") {
    fail(`expected mode "live", received ${JSON.stringify(data.mode)}.`)
  }

  const providerSummary = data.providerResults
    .map((result) => `${result.provider}:${result.operation}:${result.status}`)
    .join(", ")

  console.log(`[smoke-live-backend] ok ${data.mode} search for ${address}`)
  console.log(`[smoke-live-backend] providers ${providerSummary}`)
}

main().catch((error) => {
  fail(error instanceof Error ? error.message : String(error))
})
