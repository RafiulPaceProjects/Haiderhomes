// Layer: UI Component
// Purpose: Offers a copy action for the generated property summary.
// Do not build the summary text or fetch property data in this file.

import { ClipboardCopy } from "lucide-react"

type CopySummaryCardProps = {
  copied: boolean
  onCopy: () => void
}

export function CopySummaryCard({ copied, onCopy }: CopySummaryCardProps) {
  return (
    <div className="border-t border-surface-border bg-surface-page py-3">
      <button
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-brand-primary px-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-primaryDark"
        onClick={onCopy}
        type="button">
        <ClipboardCopy aria-hidden="true" size={16} />
        {copied ? "Summary Copied" : "Copy Summary"}
      </button>
    </div>
  )
}
