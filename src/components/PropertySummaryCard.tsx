// Layer: UI Component
// Purpose: Displays normalized property facts in a compact summary card.
// Do not call property services or infer missing facts in this file.

import type { InsurancePropertyProfile } from "~/lib/types"
import { formatCurrency, formatDate, formatSquareFeet } from "~/utils/format"
import { valueOrUnknown, yesNoUnknownLabel } from "~/utils/unknown"
import { SectionCard } from "./SectionCard"

type PropertySummaryCardProps = {
  profile: InsurancePropertyProfile
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-2 py-1.5 odd:bg-white even:bg-surface-muted">
      <dt className="px-2 text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">{label}</dt>
      <dd className="min-w-0 px-2 text-sm leading-5 text-ink">{value}</dd>
    </div>
  )
}

export function PropertySummaryCard({ profile }: PropertySummaryCardProps) {
  const hasPropertyFacts = Boolean(
    profile.property.propertyType ||
      profile.property.yearBuilt ||
      profile.property.squareFootage ||
      profile.property.bedrooms ||
      profile.property.bathrooms
  )

  return (
    <SectionCard title="Property Summary" eyebrow="Public Record">
      <p className="mb-2 text-sm font-semibold leading-5 text-ink">
        {valueOrUnknown(profile.address.formattedAddress)}
      </p>
      {!hasPropertyFacts ? (
        <p className="mb-2 rounded-md bg-amber-50 px-2 py-1.5 text-xs leading-4 text-amber-900">
          No matching property record was found for this address. Try a complete USPS-style address.
        </p>
      ) : null}
      <dl className="overflow-hidden rounded-md border border-surface-border">
        <Row label="Type" value={valueOrUnknown(profile.property.propertyType)} />
        <Row label="Built" value={valueOrUnknown(profile.property.yearBuilt)} />
        <Row label="Area" value={formatSquareFeet(profile.property.squareFootage)} />
        <Row label="Beds / Baths" value={`${valueOrUnknown(profile.property.bedrooms)} / ${valueOrUnknown(profile.property.bathrooms)}`} />
        <Row label="Roof" value={valueOrUnknown(profile.construction.roofType)} />
        <Row label="Garage" value={`${yesNoUnknownLabel(profile.exposures.garage)} (${valueOrUnknown(profile.exposures.garageSpaces)} spaces)`} />
        <Row label="Pool" value={yesNoUnknownLabel(profile.exposures.pool)} />
        <Row label="Owner Occ." value={yesNoUnknownLabel(profile.ownership.ownerOccupied)} />
        <Row label="Market" value={`${formatCurrency(profile.marketValue?.price)} market context`} />
        <Row
          label="Listing"
          value={
            profile.realEstateContext?.latestListing
              ? `${valueOrUnknown(profile.realEstateContext.latestListing.status)} · ${formatCurrency(profile.realEstateContext.latestListing.price)}`
              : "Unknown"
          }
        />
        <Row label="Last Sale" value={`${formatDate(profile.sale.lastSaleDate)} · ${formatCurrency(profile.sale.lastSalePrice)}`} />
      </dl>
    </SectionCard>
  )
}
