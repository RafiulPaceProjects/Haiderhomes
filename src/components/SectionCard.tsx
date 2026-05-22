// Layer: UI Component
// Purpose: Provides a consistent compact card shell for side-panel sections.
// Do not fetch data, own business rules, or perform normalization in this file.

import type { ReactNode } from "react"

type SectionCardProps = {
  title: string
  eyebrow?: string
  tone?: "default" | "warning" | "risk"
  children: ReactNode
}

export function SectionCard({ title, eyebrow, tone = "default", children }: SectionCardProps) {
  const barClass =
    tone === "risk" ? "bg-red-600" : tone === "warning" ? "bg-brand-primary" : "bg-surface-border"

  return (
    <section className="overflow-hidden rounded-lg border border-surface-border bg-surface-card shadow-soft">
      <div className="flex">
        <div className={`w-1 shrink-0 ${barClass}`} />
        <div className="min-w-0 flex-1 p-3">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h2 className="text-sm font-semibold leading-5 text-ink">{title}</h2>
            {eyebrow ? (
              <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold uppercase leading-3 text-ink-soft">
                {eyebrow}
              </span>
            ) : null}
          </div>
          {children}
        </div>
      </div>
    </section>
  )
}
