// Layer: Extension Background
// Purpose: Configures Chrome side-panel behavior for the extension action.
// Do not fetch property data, run underwriting rules, or store secrets in this file.

chrome.runtime.onInstalled.addListener(() => {
  void chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
})
