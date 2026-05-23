// Layer: UI Component
// Purpose: Shows ACORD 80-style prefill candidates and confidence labels.
// Do not claim fields are final underwriting answers in this file.

import type { AcordPrefillRow, AgentVerification, YesNoUnknown } from "~/lib/types"
import { SectionCard } from "./SectionCard"

type AcordPrefillCardProps = {
  rows: AcordPrefillRow[]
  verification: AgentVerification
  onVerificationChange: (verification: AgentVerification) => void
}

const roofTypeOptions = ["", "Architectural Shingle", "Asphalt Shingle", "Metal", "Tile", "Slate", "Wood Shake", "Flat / Membrane", "Other"]
const coolingOptions = ["", "Central Air", "Heat Pump", "Ductless Mini-Split", "Window Unit", "Evaporative Cooler", "None", "Other"]
const yesNoOptions: Array<{ label: string; value: YesNoUnknown }> = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
  { label: "Unknown", value: "unknown" }
]

function confidenceClass(confidence: AcordPrefillRow["confidence"]): string {
  return confidence === "confirmed" ? "text-green-700" : "text-brand-primaryDark"
}

export function AcordPrefillCard({ rows, verification, onVerificationChange }: AcordPrefillCardProps) {
  function updateVerification(nextVerification: Partial<AgentVerification>) {
    onVerificationChange({ ...verification, ...nextVerification })
  }

  return (
    <SectionCard title="ACORD 80 Prefill" eyebrow="Draft">
      <div className="space-y-1">
        {rows.map((row) => (
          <div className="grid grid-cols-[112px_1fr] gap-2 rounded-md bg-surface-muted px-2 py-1.5" key={row.label}>
            <div className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">{row.label}</div>
            <div className="min-w-0">
              <p className="text-sm leading-5 text-ink">{row.value}</p>
              <p className={`text-[10px] font-bold uppercase leading-3 tracking-[0.02em] ${confidenceClass(row.confidence)}`}>
                {row.confidence}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 border-t border-surface-border pt-3">
        <div className="grid gap-2">
          <label className="grid grid-cols-[112px_1fr] items-center gap-2">
            <span className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">Roof Type</span>
            <select
              className="h-8 min-w-0 rounded-md border border-surface-border bg-white px-2 text-sm text-ink outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
              value={verification.roofType ?? ""}
              onChange={(event) => updateVerification({ roofType: event.target.value || undefined })}>
              {roofTypeOptions.map((option) => (
                <option key={option || "unknown"} value={option}>
                  {option || "Unknown"}
                </option>
              ))}
            </select>
          </label>

          <label className="grid grid-cols-[112px_1fr] items-center gap-2">
            <span className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">Roof Updated</span>
            <input
              className="h-8 min-w-0 rounded-md border border-surface-border bg-white px-2 text-sm text-ink outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
              inputMode="numeric"
              maxLength={4}
              placeholder="Year"
              value={verification.roofUpdateYear ?? ""}
              onChange={(event) => updateVerification({ roofUpdateYear: event.target.value.replace(/\D/g, "").slice(0, 4) || undefined })}
            />
          </label>

          <label className="grid grid-cols-[112px_1fr] items-center gap-2">
            <span className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">Cooling</span>
            <select
              className="h-8 min-w-0 rounded-md border border-surface-border bg-white px-2 text-sm text-ink outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
              value={verification.coolingType ?? ""}
              onChange={(event) => updateVerification({ coolingType: event.target.value || undefined })}>
              {coolingOptions.map((option) => (
                <option key={option || "unknown"} value={option}>
                  {option || "Unknown"}
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-[112px_1fr] items-center gap-2">
            <span className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">Pool</span>
            <div className="grid grid-cols-3 overflow-hidden rounded-md border border-surface-border">
              {yesNoOptions.map((option) => (
                <button
                  className={`h-8 border-r border-surface-border text-xs font-semibold last:border-r-0 ${verification.pool === option.value ? "bg-brand-primary text-white" : "bg-white text-ink-soft hover:bg-surface-muted"}`}
                  key={option.value}
                  onClick={() => updateVerification({ pool: option.value })}
                  type="button">
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[112px_1fr] items-center gap-2">
            <span className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">Owner Occ.</span>
            <div className="grid grid-cols-3 overflow-hidden rounded-md border border-surface-border">
              {yesNoOptions.map((option) => (
                <button
                  className={`h-8 border-r border-surface-border text-xs font-semibold last:border-r-0 ${verification.ownerOccupied === option.value ? "bg-brand-primary text-white" : "bg-white text-ink-soft hover:bg-surface-muted"}`}
                  key={option.value}
                  onClick={() => updateVerification({ ownerOccupied: option.value })}
                  type="button">
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SectionCard>
  )
}
