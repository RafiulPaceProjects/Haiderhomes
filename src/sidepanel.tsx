// Layer: Extension UI
// Purpose: Hosts the Chrome side panel workflow and coordinates user actions with services.
// Do not place vendor API details, normalization internals, or secrets in this file.

import { useEffect, useMemo, useState } from "react"
import "./style.css"
import { AcordPrefillCard } from "~/components/AcordPrefillCard"
import { AddressSearch } from "~/components/AddressSearch"
import { CopySummaryCard } from "~/components/CopySummaryCard"
import { Layout } from "~/components/Layout"
import { MissingQuestionsCard } from "~/components/MissingQuestionsCard"
import { PropertySummaryCard } from "~/components/PropertySummaryCard"
import { ProviderStatusCard } from "~/components/ProviderStatusCard"
import { RiskContextCard } from "~/components/RiskContextCard"
import { SAMPLE_SEARCH_ADDRESS } from "~/lib/constants"
import type { PropertyResearchResult } from "~/lib/types"
import { searchProperty } from "~/services/property-service"
import { recordSummaryCopied } from "~/lib/api-client"
import { copyText } from "~/utils/copy"

export default function SidePanel() {
  const [address, setAddress] = useState(SAMPLE_SEARCH_ADDRESS)
  const [result, setResult] = useState<PropertyResearchResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [searchError, setSearchError] = useState<string | undefined>()

  const summaryText = useMemo(() => {
    return result?.summaryText ?? ""
  }, [result])

  async function handleSearch() {
    const nextAddress = address.trim()

    if (nextAddress.length < 5) {
      setSearchError("Enter a complete property address before searching.")
      return
    }

    setIsLoading(true)
    setCopied(false)
    setSearchError(undefined)

    try {
      const nextResult = await searchProperty(nextAddress)
      setResult(nextResult)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Property search failed."
      setSearchError(message)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCopy() {
    if (!summaryText) {
      return
    }

    await copyText(summaryText)
    if (result?.searchId) {
      await recordSummaryCopied(result.searchId)
    }
    setCopied(true)
  }

  useEffect(() => {
    void handleSearch()
  }, [])

  return (
    <Layout>
      <AddressSearch
        address={address}
        error={searchError}
        isLoading={isLoading}
        onAddressChange={setAddress}
        onSearch={handleSearch}
      />

      {result ? (
        <>
          <PropertySummaryCard profile={result.profile} />
          <ProviderStatusCard providerResults={result.providerResults} mode={result.mode} />
          <AcordPrefillCard rows={result.prefillRows} />
          <MissingQuestionsCard questions={result.profile.missingQuestions} />
          <RiskContextCard profile={result.profile} providerResults={result.providerResults} />
          <CopySummaryCard copied={copied} onCopy={handleCopy} />
        </>
      ) : null}
    </Layout>
  )
}
