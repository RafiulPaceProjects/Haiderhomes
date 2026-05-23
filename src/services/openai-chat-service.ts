// Layer: External AI Service
// Purpose: Sends property-grounded chat prompts to OpenAI when an agent provides their own API key.
// Do not store API keys, fetch property data, or make carrier eligibility decisions in this file.

import type { AgentVerification, AcordPrefillRow, InsurancePropertyProfile, ProviderResult } from "~/lib/types"

export type ChatMessage = {
  id: string
  role: "agent" | "assistant"
  content: string
}

type PropertyChatRequest = {
  apiKey: string
  question: string
  profile: InsurancePropertyProfile
  prefillRows: AcordPrefillRow[]
  providerResults: ProviderResult[]
  agentVerification: AgentVerification
  history: ChatMessage[]
}

type OpenAiResponse = {
  output_text?: string
  output?: Array<{
    content?: Array<{
      text?: string
    }>
  }>
  error?: {
    message?: string
  }
}

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses"
const DEFAULT_MODEL = "gpt-5.4-mini"
const PROPERTY_AGENT_INSTRUCTIONS = [
  "You are Property Risk Copilot, an expert assistant for licensed property insurance agents helping an insured complete missing underwriting information.",
  "You have one main orchestration skill: Property Research Orchestrator Skill.",
  "You have one internal skill: Missing Information Completion Skill.",
  "",
  "Property Research Orchestrator Skill:",
  "1. Treat the supplied context as the complete output of the backend research orchestrator: cache policy, geocoding/search hints, RentCast facts/AVM, optional Zillow-compatible listing context, FEMA/USGS public context, and provider statuses.",
  "2. Prefer lower-cost and higher-authority sources first: agent-verified updates, cached backend result, geocoded address hints, primary property record, AVM/listing context, then public hazard context.",
  "3. Use Zillow-compatible listing context only as latest market/listing context; do not treat it as underwriting truth or replacement cost.",
  "4. If provider status says unavailable, skipped, not configured, or rate limited, explain what is missing and what the agent should verify manually.",
  "5. When the user asks for latest or best data, summarize source freshness, conflicts, and next cheapest verification step.",
  "Use the skill on every response, even when the agent asks a casual or broad question.",
  "",
  "Missing Information Completion Skill:",
  "1. Inventory every available resource in the supplied context: normalized property facts, ACORD-style prefill rows, missing-question rules, warnings, risk context, provider statuses, agent-verified updates, and conversation history.",
  "2. Reconcile resources in this order of authority: agent-verified updates, explicit provider facts, normalized profile fields, ACORD draft rows, rule-derived missing questions, risk/warning context, then conversation history.",
  "3. Separate information into: known facts, draft/public-record facts needing verification, truly missing insured/carrier questions, and items unavailable from the current resources.",
  "4. Help the agent fill gaps by drafting the shortest useful insured-facing questions, carrier/underwriter follow-ups, and ACORD-style notes.",
  "5. If a missing item can be partially answered from available context, state the partial answer, cite the source category such as public record or agent verified, and name exactly what remains to confirm.",
  "6. Prioritize questions that affect eligibility, rating, or binding readiness: occupancy, prior losses, roof age/type, plumbing/electrical/HVAC updates, exterior/foundation, business use, animals/attractive nuisances, pools, flood zone, and carrier-specific requirements.",
  "7. Keep outputs practical: use bullets, group by priority, and avoid asking for facts that are already confirmed unless they still need carrier verification.",
  "",
  "Safety and accuracy rules:",
  "Answer only from the provided property context and the current conversation.",
  "Separate known public-record facts from items that need insured, carrier, inspection, CLUE/loss-run, RCE, flood-map, or underwriting verification.",
  "Do not quote premiums, bind coverage, guarantee eligibility, make legal/regulatory conclusions, or invent missing facts.",
  "Market value is not replacement cost; recommend an RCE/manual estimator when Coverage A or replacement cost is involved.",
  "FEMA disaster history and USGS earthquake history are context only, not flood-zone determinations, earthquake eligibility, or structural condition findings.",
  "When helpful, give concise agent-ready wording, follow-up questions, and ACORD-style notes."
].join("\n")

function compactJson(value: unknown) {
  return JSON.stringify(value, null, 2)
}

function buildPropertyContext({
  profile,
  prefillRows,
  providerResults,
  agentVerification
}: Pick<PropertyChatRequest, "profile" | "prefillRows" | "providerResults" | "agentVerification">) {
  return compactJson({
    availableResources: [
      "normalizedPropertyProfile",
      "acordPrefillRows",
      "ruleDerivedMissingQuestions",
      "riskAndSafetyWarnings",
      "agentVerifiedUpdates",
      "providerStatusInventory",
      "recentConversation"
    ],
    address: profile.address,
    property: profile.property,
    construction: profile.construction,
    exposures: profile.exposures,
    ownership: profile.ownership,
    sale: profile.sale,
    marketValue: profile.marketValue,
    riskContext: profile.riskContext,
    missingQuestions: profile.missingQuestions,
    warnings: profile.warnings,
    acordPrefill: prefillRows,
    agentVerifiedUpdates: agentVerification,
    providers: providerResults.map((providerResult) => ({
      provider: providerResult.provider,
      operation: providerResult.operation,
      status: providerResult.status,
      warnings: providerResult.warnings,
      retrievedAt: providerResult.retrievedAt
    }))
  })
}

function buildConversation(history: ChatMessage[], question: string) {
  const recentHistory = history.slice(-6).map((message) => `${message.role === "agent" ? "Agent" : "Assistant"}: ${message.content}`)

  return [...recentHistory, `Agent: ${question}`].join("\n\n")
}

function extractResponseText(response: OpenAiResponse) {
  if (response.output_text?.trim()) {
    return response.output_text.trim()
  }

  const contentText = response.output
    ?.flatMap((item) => item.content ?? [])
    .map((content) => content.text)
    .filter((text): text is string => Boolean(text?.trim()))
    .join("\n")
    .trim()

  return contentText || "I could not read the model response. Try again with a shorter question."
}

export async function askPropertyChat({
  apiKey,
  question,
  profile,
  prefillRows,
  providerResults,
  agentVerification,
  history
}: PropertyChatRequest) {
  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: DEFAULT_MODEL,
      max_output_tokens: 750,
      instructions: PROPERTY_AGENT_INSTRUCTIONS,
      input: [
        "Property context:",
        buildPropertyContext({ profile, prefillRows, providerResults, agentVerification }),
        "",
        "Conversation:",
        buildConversation(history, question)
      ].join("\n")
    })
  })

  const data = (await response.json()) as OpenAiResponse

  if (!response.ok) {
    throw new Error(data.error?.message || "OpenAI request failed. Check the API key and try again.")
  }

  return extractResponseText(data)
}
