// Layer: Extension UI
// Purpose: Provides a compact popup entry point for opening the side panel.
// Do not duplicate the side-panel workflow or fetch property data in this file.

import "./style.css"
import { APP_NAME } from "~/lib/constants"

export default function Popup() {
  async function openSidePanel() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })

    if (tab?.windowId) {
      await chrome.sidePanel.open({ windowId: tab.windowId })
    }
  }

  return (
    <main className="w-72 bg-surface-page p-4 text-ink">
      <p className="text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-brand-primaryDark">
        Chrome Extension
      </p>
      <h1 className="mt-1 text-lg font-semibold leading-6">{APP_NAME}</h1>
      <p className="mt-2 text-sm leading-5 text-ink-muted">
        Research property facts, surface unknowns, and copy an underwriting summary.
      </p>
      <button
        className="mt-4 h-9 w-full rounded-md bg-brand-primary px-3 text-sm font-semibold text-white hover:bg-brand-primaryDark"
        onClick={openSidePanel}
        type="button">
        Open Side Panel
      </button>
    </main>
  )
}
