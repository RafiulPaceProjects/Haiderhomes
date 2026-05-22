// Layer: UI Component
// Purpose: Displays risk warnings and future context source status.
// Do not fetch FEMA/USGS data or convert context into coverage approval decisions in this file.

import { ShieldAlert } from "lucide-react"
import type { InsurancePropertyProfile, ProviderResult } from "~/lib/types"
import { SectionCard } from "./SectionCard"

type RiskContextCardProps = {
  profile: InsurancePropertyProfile
  providerResults: ProviderResult[]
}

function sourceStatus(providerResults: ProviderResult[], provider: "fema" | "usgs"): string {
  const result = providerResults.find((item) => item.provider === provider)

  if (!result) {
    return "Not requested"
  }

  if (result.status === "success") {
    return "Live context"
  }

  if (result.status === "no_context") {
    return "No context found"
  }

  if (result.status === "mock") {
    return "Mock"
  }

  return "Unavailable"
}

export function RiskContextCard({ profile, providerResults }: RiskContextCardProps) {
  return (
    <SectionCard title="Risk Warnings" eyebrow="Verify" tone="risk">
      <ul className="space-y-2">
        {profile.warnings.map((warning) => (
          <li className="flex gap-2 text-sm leading-5 text-ink" key={warning}>
            <ShieldAlert className="mt-0.5 shrink-0 text-red-600" size={15} aria-hidden="true" />
            <span>{warning}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded border border-surface-border bg-surface-muted p-2">
          <p className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">FEMA</p>
          <p className="mt-1 text-xs leading-4 text-ink">{sourceStatus(providerResults, "fema")}</p>
        </div>
        <div className="rounded border border-surface-border bg-surface-muted p-2">
          <p className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">USGS</p>
          <p className="mt-1 text-xs leading-4 text-ink">{sourceStatus(providerResults, "usgs")}</p>
        </div>
      </div>
    </SectionCard>
  )
}
