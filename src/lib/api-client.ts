// Layer: API Client Preparation
// Purpose: Centralizes future browser-safe client setup for Supabase and backend proxies.
// Do not store secrets, service-role keys, or direct paid data-provider credentials in this file.

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { PropertyResearchResult } from "./types"

let browserSupabaseClient: SupabaseClient | null | undefined

export function createBrowserSupabaseClient(): SupabaseClient | null {
  if (browserSupabaseClient !== undefined) {
    return browserSupabaseClient
  }

  const url = process.env.PLASMO_PUBLIC_SUPABASE_URL
  const anonKey = process.env.PLASMO_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !anonKey) {
    browserSupabaseClient = null
    return null
  }

  browserSupabaseClient = createClient(url, anonKey)
  return browserSupabaseClient
}

export function hasLiveBackendConfig(): boolean {
  return Boolean(process.env.PLASMO_PUBLIC_SUPABASE_URL && process.env.PLASMO_PUBLIC_SUPABASE_ANON_KEY)
}

export async function invokePropertySearch(address: string): Promise<PropertyResearchResult> {
  const client = createBrowserSupabaseClient()

  if (!client) {
    throw new Error("Supabase backend is not configured.")
  }

  const { data, error } = await client.functions.invoke<PropertyResearchResult>("property-search", {
    body: { address }
  })

  if (error) {
    throw new Error(error.message)
  }

  if (!data) {
    throw new Error("Property search returned no data.")
  }

  return data
}

export async function recordSummaryCopied(searchId: string): Promise<void> {
  const client = createBrowserSupabaseClient()

  if (!client) {
    return
  }

  await client.functions.invoke("record-copy", {
    body: { searchId }
  })
}
