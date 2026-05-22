// Layer: UI Component
// Purpose: Shows ACORD 80-style prefill candidates and confidence labels.
// Do not claim fields are final underwriting answers in this file.

import type { AcordPrefillRow } from "~/lib/types"
import { SectionCard } from "./SectionCard"

type AcordPrefillCardProps = {
  rows: AcordPrefillRow[]
}

export function AcordPrefillCard({ rows }: AcordPrefillCardProps) {
  return (
    <SectionCard title="ACORD 80 Prefill" eyebrow="Draft">
      <div className="space-y-1">
        {rows.map((row) => (
          <div className="grid grid-cols-[112px_1fr] gap-2 rounded-md bg-surface-muted px-2 py-1.5" key={row.label}>
            <div className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">{row.label}</div>
            <div className="min-w-0">
              <p className="text-sm leading-5 text-ink">{row.value}</p>
              <p className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-brand-primaryDark">
                {row.confidence}
              </p>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  )
}
