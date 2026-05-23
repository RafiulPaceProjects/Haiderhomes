// Layer: Extension UI
// Purpose: Hosts the Chrome side panel workflow and coordinates user actions with services.
// Do not place vendor API details, normalization internals, or secrets in this file.

import { useEffect, useMemo, useRef, useState } from "react"
import "./style.css"
import { ClipboardList, MessageCircle } from "lucide-react"
import { AcordPrefillCard } from "~/components/AcordPrefillCard"
import { AddressSearch } from "~/components/AddressSearch"
import { AgentChatCard } from "~/components/AgentChatCard"
import { CopySummaryCard } from "~/components/CopySummaryCard"
import { Layout } from "~/components/Layout"
import { MissingQuestionsCard } from "~/components/MissingQuestionsCard"
import { PropertySummaryCard } from "~/components/PropertySummaryCard"
import { ProviderStatusCard } from "~/components/ProviderStatusCard"
import { RiskContextCard } from "~/components/RiskContextCard"
import { SAMPLE_SEARCH_ADDRESS } from "~/lib/constants"
import type { AddressSuggestion, AgentVerification, PropertyResearchResult } from "~/lib/types"
import { applyAgentVerification, buildAgentVerificationSummary, filterResolvedMissingQuestions } from "~/lib/agent-verification"
import { searchProperty } from "~/services/property-service"
import { lookupAddressSuggestions, recordSummaryCopied } from "~/lib/api-client"
import { copyText } from "~/utils/copy"

export default function SidePanel() {
  const searchRequestIdRef = useRef(0)
  const [address, setAddress] = useState(SAMPLE_SEARCH_ADDRESS)
  const [result, setResult] = useState<PropertyResearchResult | null>(null)
  const [activeMode, setActiveMode] = useState<"research" | "chat">("research")
  const [isLoading, setIsLoading] = useState(false)
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [shouldSuggest, setShouldSuggest] = useState(false)
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [agentVerification, setAgentVerification] = useState<AgentVerification>({})
  const [copied, setCopied] = useState(false)
  const [searchError, setSearchError] = useState<string | undefined>()

  const verifiedPrefillRows = useMemo(() => {
    return result ? applyAgentVerification(result.prefillRows, agentVerification) : []
  }, [agentVerification, result])

  const unresolvedQuestions = useMemo(() => {
    return result ? filterResolvedMissingQuestions(result.profile.missingQuestions, agentVerification) : []
  }, [agentVerification, result])

  const summaryText = useMemo(() => {
    if (!result?.summaryText) {
      return ""
    }

    const verificationSummary = buildAgentVerificationSummary(agentVerification)

    if (verificationSummary.length === 0) {
      return result.summaryText
    }

    return [
      result.summaryText,
      "",
      "Agent Verified Updates",
      ...verificationSummary.map((line) => `- ${line}`)
    ].join("\n")
  }, [agentVerification, result])

  async function handleSearch() {
    const nextAddress = address.trim()

    if (nextAddress.length < 5) {
      setSearchError("Enter a complete property address before searching.")
      return
    }

    setIsLoading(true)
    setShouldSuggest(false)
    setSuggestions([])
    setCopied(false)
    setSearchError(undefined)
    const requestId = searchRequestIdRef.current + 1
    searchRequestIdRef.current = requestId

    try {
      const nextResult = await searchProperty(nextAddress)
      if (searchRequestIdRef.current === requestId) {
        setResult(nextResult)
        setAgentVerification({})
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Property search failed."
      if (searchRequestIdRef.current === requestId) {
        setSearchError(message)
      }
    } finally {
      if (searchRequestIdRef.current === requestId) {
        setIsLoading(false)
      }
    }
  }

  function handleAddressChange(nextAddress: string) {
    setAddress(nextAddress)
    setShouldSuggest(true)
    setSearchError(undefined)

    if (nextAddress.trim().length < 5) {
      setSuggestions([])
    }
  }

  function handleSuggestionSelect(suggestion: AddressSuggestion) {
    setAddress(suggestion.formattedAddress)
    setShouldSuggest(false)
    setSuggestions([])
    setSearchError(undefined)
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

  useEffect(() => {
    const query = address.trim()

    if (!shouldSuggest || query.length < 5) {
      setIsSuggesting(false)
      setSuggestions([])
      return
    }

    let isCurrent = true
    const timeout = window.setTimeout(() => {
      setIsSuggesting(true)
      lookupAddressSuggestions(query)
        .then((nextSuggestions) => {
          if (isCurrent) {
            setSuggestions(nextSuggestions.filter((suggestion) => suggestion.formattedAddress !== query))
          }
        })
        .catch(() => {
          if (isCurrent) {
            setSuggestions([])
          }
        })
        .finally(() => {
          if (isCurrent) {
            setIsSuggesting(false)
          }
        })
    }, 450)

    return () => {
      isCurrent = false
      window.clearTimeout(timeout)
    }
  }, [address, shouldSuggest])

  return (
    <Layout>
      <AddressSearch
        address={address}
        error={searchError}
        isLoading={isLoading}
        isSuggesting={isSuggesting}
        suggestions={suggestions}
        onAddressChange={handleAddressChange}
        onSuggestionSelect={handleSuggestionSelect}
        onSearch={handleSearch}
      />

      {result ? (
        <>
          <div className="grid grid-cols-2 gap-2 rounded-lg border border-surface-border bg-surface-card p-1 shadow-soft">
            <button
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-semibold transition ${
                activeMode === "research" ? "bg-ink text-white shadow-soft" : "text-ink-soft hover:bg-surface-muted hover:text-ink"
              }`}
              onClick={() => setActiveMode("research")}
              type="button">
              <ClipboardList aria-hidden="true" size={15} />
              Research
            </button>
            <button
              className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-semibold transition ${
                activeMode === "chat" ? "bg-brand-primary text-white shadow-soft" : "text-ink-soft hover:bg-surface-muted hover:text-ink"
              }`}
              onClick={() => setActiveMode("chat")}
              type="button">
              <MessageCircle aria-hidden="true" size={15} />
              Chat
            </button>
          </div>

          {activeMode === "research" ? (
            <>
              <PropertySummaryCard profile={result.profile} />
              <ProviderStatusCard providerResults={result.providerResults} mode={result.mode} />
              <AcordPrefillCard rows={verifiedPrefillRows} verification={agentVerification} onVerificationChange={setAgentVerification} />
              <MissingQuestionsCard questions={unresolvedQuestions} />
              <RiskContextCard profile={result.profile} providerResults={result.providerResults} />
              <CopySummaryCard copied={copied} onCopy={handleCopy} />
            </>
          ) : (
            <AgentChatCard
              agentVerification={agentVerification}
              prefillRows={verifiedPrefillRows}
              profile={result.profile}
              providerResults={result.providerResults}
            />
          )}
        </>
      ) : null}
    </Layout>
  )
}
