// Layer: UI Component
// Purpose: Provides a property-grounded AI chat mode for insurance agents.
// Do not fetch property records, normalize provider data, or make underwriting decisions in this file.

import { KeyRound, Loader2, MessageCircle, Send, ShieldCheck, Sparkles } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import type { AgentVerification, AcordPrefillRow, InsurancePropertyProfile, ProviderResult } from "~/lib/types"
import { askPropertyChat, type ChatMessage } from "~/services/openai-chat-service"
import { SectionCard } from "./SectionCard"

type AgentChatCardProps = {
  profile: InsurancePropertyProfile
  prefillRows: AcordPrefillRow[]
  providerResults: ProviderResult[]
  agentVerification: AgentVerification
}

const STORAGE_KEY = "property-risk-copilot-openai-key"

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
  const [apiKey, setApiKey] = useState("")
  const [rememberKey, setRememberKey] = useState(false)
  const [question, setQuestion] = useState("")
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask me to run the missing-info skill for this property. I will use the current search, ACORD draft, risk context, provider status, and agent-verified updates to separate known facts from insured or carrier follow-ups."
    }
  ])
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | undefined>()

  const prompts = useMemo(() => suggestedPrompts(profile), [profile])

  useEffect(() => {
    const savedKey = window.localStorage.getItem(STORAGE_KEY)

    if (savedKey) {
      setApiKey(savedKey)
      setRememberKey(true)
    }
  }, [])

  useEffect(() => {
    if (rememberKey && apiKey.trim()) {
      window.localStorage.setItem(STORAGE_KEY, apiKey.trim())
      return
    }

    window.localStorage.removeItem(STORAGE_KEY)
  }, [apiKey, rememberKey])

  async function handleSend(nextQuestion = question) {
    const cleanQuestion = nextQuestion.trim()
    const cleanApiKey = apiKey.trim()

    if (!cleanApiKey) {
      setError("Paste an OpenAI API key to start the property chat.")
      return
    }

    if (!cleanQuestion) {
      setError("Ask a property or underwriting question first.")
      return
    }

    const agentMessage: ChatMessage = {
      id: createMessageId(),
      role: "agent",
      content: cleanQuestion
    }

    const nextMessages = [...messages, agentMessage]

    setMessages(nextMessages)
    setQuestion("")
    setError(undefined)
    setIsSending(true)

    try {
      const answer = await askPropertyChat({
        apiKey: cleanApiKey,
        question: cleanQuestion,
        profile,
        prefillRows,
        providerResults,
        agentVerification,
        history: messages
      })

      setMessages([
        ...nextMessages,
        {
          id: createMessageId(),
          role: "assistant",
          content: answer
        }
      ])
    } catch (chatError) {
      const message = chatError instanceof Error ? chatError.message : "Chat request failed."
      setError(message)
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
            <p className="mt-0.5 text-xs leading-4 text-ink-soft">
              Uses every available property resource to help fill unresolved insured information. No key is bundled with the extension.
            </p>
          </div>
        </div>

        <label className="mt-3 block text-[10px] font-bold uppercase leading-3 tracking-[0.02em] text-ink-soft">
          OpenAI API Key
        </label>
        <div className="mt-1 flex items-center gap-2 rounded-md border border-surface-border bg-white px-2 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-warning">
          <KeyRound aria-hidden="true" className="shrink-0 text-ink-soft" size={14} />
          <input
            aria-label="OpenAI API key"
            className="h-9 min-w-0 flex-1 bg-transparent text-sm leading-5 outline-none"
            placeholder="sk-..."
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
        </div>
        <label className="mt-2 flex items-center gap-2 text-xs leading-4 text-ink-soft">
          <input
            checked={rememberKey}
            className="h-3.5 w-3.5 rounded border-surface-border text-brand-primary focus:ring-brand-warning"
            type="checkbox"
            onChange={(event) => setRememberKey(event.target.checked)}
          />
          Remember key on this browser
        </label>
      </div>

      <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
        {messages.map((message) => (
          <div
            className={`rounded-lg px-3 py-2 text-sm leading-5 ${
              message.role === "agent"
                ? "ml-7 bg-ink text-white"
                : "mr-7 border border-surface-border bg-white text-ink"
            }`}
            key={message.id}>
            <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase leading-3 tracking-[0.02em] opacity-80">
              {message.role === "agent" ? <MessageCircle aria-hidden="true" size={12} /> : <ShieldCheck aria-hidden="true" size={12} />}
              {message.role === "agent" ? "Agent" : "Copilot"}
            </div>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        ))}
        {isSending ? (
          <div className="mr-7 inline-flex items-center gap-2 rounded-lg border border-surface-border bg-white px-3 py-2 text-sm leading-5 text-ink-soft">
            <Loader2 aria-hidden="true" className="animate-spin" size={14} />
            Thinking through the property file
          </div>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {prompts.map((prompt) => (
          <button
            className="rounded-md border border-surface-border bg-white px-2 py-1 text-left text-[11px] font-semibold leading-4 text-ink-soft transition hover:border-brand-primary hover:text-brand-primaryDark"
            disabled={isSending}
            key={prompt}
            onClick={() => void handleSend(prompt)}
            type="button">
            {prompt}
          </button>
        ))}
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          void handleSend()
        }}>
        <textarea
          aria-label="Ask about this property"
          className="min-h-20 min-w-0 flex-1 resize-none rounded-md border border-surface-border bg-white px-3 py-2 text-sm leading-5 outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-warning"
          placeholder="Ask for missing insured questions, verification gaps, or an ACORD-ready note..."
          value={question}
          onChange={(event) => {
            setQuestion(event.target.value)
            setError(undefined)
          }}
        />
        <button
          aria-label="Send property chat question"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-brand-primary text-white shadow-soft transition hover:bg-brand-primaryDark disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSending}
          type="submit">
          {isSending ? <Loader2 aria-hidden="true" className="animate-spin" size={16} /> : <Send aria-hidden="true" size={16} />}
        </button>
      </form>
      {error ? <p className="mt-2 text-xs leading-4 text-red-700">{error}</p> : null}
    </SectionCard>
  )
}
