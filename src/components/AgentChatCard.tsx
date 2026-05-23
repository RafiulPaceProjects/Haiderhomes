// Layer: UI Component
// Purpose: Provides a property-grounded AI chat mode for insurance agents.
// Do not fetch property records, normalize provider data, or make underwriting decisions in this file.

import { KeyRound, Loader2, MessageCircle, Send, ShieldCheck, Sparkles, Settings2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type { AgentVerification, AcordPrefillRow, InsurancePropertyProfile, ProviderResult } from "~/lib/types"
import { PROVIDER_REGISTRY } from "~/lib/ai-providers"
import { getAdapter } from "~/services/ai-adapter"
import { SectionCard } from "./SectionCard"

type AgentChatCardProps = {
  profile: InsurancePropertyProfile
  prefillRows: AcordPrefillRow[]
  providerResults: ProviderResult[]
  agentVerification: AgentVerification
}

type ChatMessage = { id: string; role: "agent" | "assistant"; content: string }

const STORAGE_KEY = "property-risk-copilot-ai-config"

function createMessageId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function suggestedPrompts(profile: InsurancePropertyProfile) {
  const address = profile.address.formattedAddress || "this property"
  return [
    `Run the missing-info skill for ${address}.`,
    "Draft insured-facing questions for every unresolved item.",
    "Create an ACORD-ready note with known facts and verification gaps."
  ]
}

export function AgentChatCard({ profile, prefillRows, providerResults, agentVerification }: AgentChatCardProps) {
  const [providerId, setProviderId] = useState("openai")
  const [apiKey, setApiKey] = useState("")
  const [rememberKey, setRememberKey] = useState(false)
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Ask me to run the missing-info skill. Select your preferred AI model above."
    }
  ])
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const prompts = useMemo(() => suggestedPrompts(profile), [profile])

  useEffect(() => {
    const savedConfig = window.localStorage.getItem(STORAGE_KEY)
    if (savedConfig) {
      const { providerId: savedId, apiKey: savedKey } = JSON.parse(savedConfig)
      setProviderId(savedId)
      setApiKey(savedKey)
      setRememberKey(true)
    }
  }, [])

  useEffect(() => {
    if (rememberKey && apiKey.trim()) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ providerId, apiKey: apiKey.trim() }))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  }, [providerId, apiKey, rememberKey])

  async function handleSend(nextQuestion = question) {
    const cleanQuestion = nextQuestion.trim()
    const cleanApiKey = apiKey.trim()

    if (!cleanApiKey) {
      setError(`Paste an API key for ${PROVIDER_REGISTRY[providerId as keyof typeof PROVIDER_REGISTRY].name} to start.`)
      return
    }

    if (!cleanQuestion) {
      setError("Ask a property or underwriting question first.")
      return
    }

    const agentMessage: ChatMessage = { id: createMessageId(), role: "agent", content: cleanQuestion }
    const nextMessages = [...messages, agentMessage]

    setMessages(nextMessages)
    setQuestion("")
    setError(undefined)
    setIsSending(true)

    try {
      const adapter = getAdapter(providerId, cleanApiKey)
      // Note: In a real integration, we would pass 'profile', 'prefillRows', etc. to the adapter context
      const answer = await adapter.send(nextMessages, PROVIDER_REGISTRY[providerId as keyof typeof PROVIDER_REGISTRY].defaultModel)

      setMessages([
        ...nextMessages,
        { id: createMessageId(), role: "assistant", content: answer }
      ])
    } catch (chatError) {
      setError(chatError instanceof Error ? chatError.message : "Chat request failed.")
      setMessages(messages)
    } finally {
      setIsSending(false)
    }
  }

  return (
    <SectionCard title="Agent Chat" eyebrow="AI Mode">
      <div className="rounded-md border border-orange-200 bg-gradient-to-br from-white via-orange-50 to-white p-3">
        <div className="flex items-start gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-primary text-white shadow-soft">
            <Sparkles aria-hidden="true" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-5 text-ink">Property-grounded insurance chat</p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">Provider</label>
            <select
              className="mt-1 w-full rounded-md border border-surface-border bg-white px-2 py-1.5 text-sm outline-none"
              value={providerId}
              onChange={(e) => setProviderId(e.target.value)}>
              {Object.entries(PROVIDER_REGISTRY).map(([id, def]) => (
                <option key={id} value={id}>{def.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">API Key</label>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-surface-border bg-white px-2 py-1.5 text-sm outline-none"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
        {messages.map((message) => (
          <div
            className={`rounded-lg px-3 py-2 text-sm leading-5 ${
              message.role === "agent" ? "ml-7 bg-ink text-white" : "mr-7 border border-surface-border bg-white text-ink"
            }`}
            key={message.id}>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        ))}
        {isSending ? <div className="mr-7 p-2 text-sm text-ink-soft">Thinking...</div> : null}
      </div>

      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void handleSend() }}>
        <textarea
          className="min-h-20 flex-1 rounded-md border border-surface-border bg-white px-3 py-2 text-sm outline-none"
          placeholder="Ask anything..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button className="h-10 w-10 flex items-center justify-center rounded-md bg-brand-primary text-white" type="submit">
          {isSending ? <Loader2 className="animate-spin" size={16} /> : <Send size={16} />}
        </button>
      </form>
      {error ? <p className="mt-2 text-xs text-red-700">{error}</p> : null}
    </SectionCard>
  )
}
