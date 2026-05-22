// Layer: UI Component
// Purpose: Captures an address and starts a property lookup.
// Do not fetch property data directly or validate vendor responses in this file.

import { Search } from "lucide-react"
import { SAMPLE_SEARCH_ADDRESS } from "~/lib/constants"

type AddressSearchProps = {
  address: string
  error?: string
  isLoading: boolean
  onAddressChange: (address: string) => void
  onSearch: () => void
}

export function AddressSearch({ address, error, isLoading, onAddressChange, onSearch }: AddressSearchProps) {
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
        <input
          aria-invalid={Boolean(error)}
          aria-label="Property address"
          className="h-9 min-w-0 flex-1 rounded-md border border-surface-border bg-white px-3 text-sm leading-5 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
          placeholder={SAMPLE_SEARCH_ADDRESS}
          value={address}
          onChange={(event) => onAddressChange(event.target.value)}
        />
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
