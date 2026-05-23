// Layer: UI Component
// Purpose: Captures an address and starts a property lookup.
// Do not fetch property data directly or validate vendor responses in this file.

import { Loader2, MapPin, Search, X } from "lucide-react"
import { SAMPLE_SEARCH_ADDRESS } from "~/lib/constants"
import type { AddressSuggestion } from "~/lib/types"

type AddressSearchProps = {
  address: string
  error?: string
  isLoading: boolean
  isSuggesting?: boolean
  suggestions?: AddressSuggestion[]
  onAddressChange: (address: string) => void
  onSuggestionSelect?: (suggestion: AddressSuggestion) => void
  onSearch: () => void
}

export function AddressSearch({
  address,
  error,
  isLoading,
  isSuggesting = false,
  suggestions = [],
  onAddressChange,
  onSuggestionSelect,
  onSearch
}: AddressSearchProps) {
  const hasSuggestions = suggestions.length > 0

  return (
    <form
      className="rounded-lg border border-surface-border bg-surface-card p-3 shadow-soft"
      onSubmit={(event) => {
        event.preventDefault()
        onSearch()
      }}>
      <label className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">
        Property Address
      </label>
      <div className="mt-2 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <input
            aria-autocomplete="list"
            aria-invalid={Boolean(error)}
            aria-label="Property address"
            aria-expanded={hasSuggestions}
            className="h-9 w-full rounded-md border border-surface-border bg-white px-3 pr-9 text-sm leading-5 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
            placeholder={SAMPLE_SEARCH_ADDRESS}
            value={address}
            onChange={(event) => onAddressChange(event.target.value)}
          />
          {isSuggesting ? (
            <span className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center text-ink-soft">
              <Loader2 aria-hidden="true" className="animate-spin" size={14} />
            </span>
          ) : address ? (
            <button
              aria-label="Clear property address"
              className="absolute right-1 top-1 inline-flex h-7 w-7 items-center justify-center rounded text-ink-soft transition hover:bg-surface-muted hover:text-ink"
              onClick={() => onAddressChange("")}
              type="button">
              <X aria-hidden="true" size={14} />
            </button>
          ) : null}
          {hasSuggestions ? (
            <ul className="absolute left-0 right-0 top-10 z-10 max-h-56 overflow-auto rounded-md border border-surface-border bg-white py-1 shadow-soft">
              {suggestions.map((suggestion) => (
                <li key={suggestion.id}>
                  <button
                    className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm leading-5 text-ink transition hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => onSuggestionSelect?.(suggestion)}
                    type="button">
                    <MapPin aria-hidden="true" className="mt-0.5 shrink-0 text-brand-primary" size={14} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{suggestion.formattedAddress}</span>
                      {suggestion.granularity ? (
                        <span className="block truncate text-[11px] leading-4 text-ink-soft">{suggestion.granularity.toLowerCase().replaceAll("_", " ")}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-brand-primary px-3 text-sm font-semibold text-white transition hover:bg-brand-primaryDark disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isLoading}
          type="submit">
          <Search aria-hidden="true" size={15} />
          {isLoading ? "Searching" : "Search"}
        </button>
      </div>
      {error ? <p className="mt-2 text-xs leading-4 text-red-700">{error}</p> : null}
    </form>
  )
}
