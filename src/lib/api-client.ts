// Layer: API Client Preparation
// Purpose: Centralizes future browser-safe client setup for Supabase and backend proxies.
// Do not store secrets, service-role keys, or direct paid data-provider credentials in this file.

import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { AddressSuggestion, PropertyResearchResult } from "./types"

let browserSupabaseClient: SupabaseClient | null | undefined
const propertySearchCache = new Map<string, Promise<PropertyResearchResult>>()
const addressSuggestionCache = new Map<string, Promise<AddressSuggestion[]>>()
const MAX_SESSION_CACHE_ITEMS = 25

function normalizeCacheKey(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase()
}

function setBoundedCacheValue<T>(cache: Map<string, Promise<T>>, key: string, value: Promise<T>) {
  if (cache.size >= MAX_SESSION_CACHE_ITEMS && !cache.has(key)) {
    const oldestKey = cache.keys().next().value

    if (oldestKey) {
      cache.delete(oldestKey)
    }
  }

  cache.set(key, value)
}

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

export function allowsMockFallback(): boolean {
  return process.env.PLASMO_PUBLIC_ALLOW_MOCK_FALLBACK === "true" || process.env.NODE_ENV !== "production"
}

export async function invokePropertySearch(address: string): Promise<PropertyResearchResult> {
  const cacheKey = normalizeCacheKey(address)
  const cachedSearch = propertySearchCache.get(cacheKey)

  if (cachedSearch) {
    return cachedSearch
  }

  const client = createBrowserSupabaseClient()

  if (!client) {
    throw new Error("Supabase backend is not configured.")
  }

  const searchPromise = client.functions
    .invoke<PropertyResearchResult>("property-search", {
      body: { address: address.trim() }
    })
    .then(({ data, error }) => {
      if (error) {
        propertySearchCache.delete(cacheKey)
        throw new Error(error.message)
      }

      if (!data) {
        propertySearchCache.delete(cacheKey)
        throw new Error("Property search returned no data.")
      }

      return data
    })
    .catch((error) => {
      propertySearchCache.delete(cacheKey)
      throw error
    })

  setBoundedCacheValue(propertySearchCache, cacheKey, searchPromise)
  return searchPromise
}

export async function lookupAddressSuggestions(address: string): Promise<AddressSuggestion[]> {
  const cacheKey = normalizeCacheKey(address)

  if (cacheKey.length < 5) {
    return []
  }

  const cachedSuggestions = addressSuggestionCache.get(cacheKey)

  if (cachedSuggestions) {
    return cachedSuggestions
  }

  const client = createBrowserSupabaseClient()

  if (!client) {
    return []
  }

  const suggestionsPromise = client.functions
    .invoke<{ suggestions: AddressSuggestion[] }>("address-geocode", {
      body: { address: address.trim() }
    })
    .then(({ data, error }) => {
      if (error) {
        addressSuggestionCache.delete(cacheKey)
        throw new Error(error.message)
      }

      return data?.suggestions ?? []
    })
    .catch((error) => {
      addressSuggestionCache.delete(cacheKey)
      throw error
    })

  setBoundedCacheValue(addressSuggestionCache, cacheKey, suggestionsPromise)
  return suggestionsPromise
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
