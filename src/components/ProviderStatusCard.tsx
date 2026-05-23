// Layer: UI Component
// Purpose: Shows live/mock provider status without exposing provider payloads or secrets.
// Do not fetch data, normalize responses, or decide underwriting meaning in this file.

import { CircleCheck, CircleDashed, CircleOff, FlaskConical } from "lucide-react"
import type { ProviderDisplayState, ProviderResult } from "~/lib/types"
import { SectionCard } from "./SectionCard"

type ProviderStatusCardProps = {
  providerResults: ProviderResult[]
  mode: "live" | "mock"
}

function displayStateForStatus(status: ProviderResult["status"]): ProviderDisplayState {
  if (status === "success") {
    return "Live"
  }

  if (status === "mock") {
    return "Mock"
  }

  if (status === "no_context" || status === "not_found") {
    return "No context"
  }

  return "Unavailable"
}

function Icon({ state }: { state: ProviderDisplayState }) {
  if (state === "Live") {
    return <CircleCheck className="text-green-700" size={15} aria-hidden="true" />
  }

  if (state === "Mock") {
    return <FlaskConical className="text-brand-primaryDark" size={15} aria-hidden="true" />
  }

  if (state === "No context") {
    return <CircleDashed className="text-ink-soft" size={15} aria-hidden="true" />
  }

  return <CircleOff className="text-red-600" size={15} aria-hidden="true" />
}

export function ProviderStatusCard({ providerResults, mode }: ProviderStatusCardProps) {
  return (
    <SectionCard title="Provider Status" eyebrow={mode}>
      <div className="space-y-1">
        {providerResults.map((result) => {
          const state = displayStateForStatus(result.status)

          return (
            <div
              className="grid grid-cols-[20px_88px_1fr] items-center gap-2 rounded-md bg-surface-muted px-2 py-1.5"
              key={`${result.provider}-${result.operation}`}>
              <Icon state={state} />
              <p className="text-xs font-semibold uppercase leading-4 tracking-[0.02em] text-ink-soft">
                {result.provider}
              </p>
              <div className="min-w-0">
                <p className="text-sm leading-5 text-ink">{state}</p>
                <p className="truncate text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">
                  {result.operation}
                </p>
                {result.warnings.length > 0 ? (
                  <p className="mt-0.5 text-xs leading-4 text-ink-soft">{result.warnings[0]}</p>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>
    </SectionCard>
  )
}
