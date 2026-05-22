// Layer: UI Component
// Purpose: Creates the fixed side-panel page frame and header.
// Do not fetch data, define insurance rules, or store secrets in this file.

import type { ReactNode } from "react"
import { APP_NAME } from "~/lib/constants"

type LayoutProps = {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <main className="min-h-screen bg-surface-page text-ink">
      <div className="mx-auto flex w-full max-w-[420px] flex-col gap-3 px-4 py-4">
        <header className="border-b border-surface-border pb-3">
          <p className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-brand-primaryDark">
            Browser Side Panel
          </p>
          <h1 className="mt-1 text-lg font-semibold leading-6 text-ink">{APP_NAME}</h1>
        </header>
        {children}
      </div>
    </main>
  )
}
