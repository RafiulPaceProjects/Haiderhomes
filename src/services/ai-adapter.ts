import { PROVIDER_REGISTRY, type AIProviderDefinition } from "~/lib/ai-providers"
import type { ChatMessage } from "~/services/openai-chat-service"

function toOpenAiRole(role: string): string {
  return role === "agent" ? "user" : role
}

export class GenericRestAdapter {
  constructor(private definition: AIProviderDefinition, private apiKey: string) {}

  async send(messages: ChatMessage[], model: string) {
    const url = `${this.definition.baseUrl}${this.definition.endpoints.chat}`

    const body = {
      model: model,
      messages: messages.map(m => ({ role: toOpenAiRole(m.role), content: m.content }))
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    })

    if (!response.ok) {
      throw new Error(`Provider error: ${response.statusText}`)
    }

    const data = await response.json()
    return data.choices[0].message.content
  }
}

export class GeminiAdapter {
  constructor(private definition: AIProviderDefinition, private apiKey: string) {}

  async send(messages: ChatMessage[], model: string) {
    const url = `${this.definition.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`

    const contents = messages.map(m => ({
      role: toOpenAiRole(m.role),
      parts: [{ text: m.content }]
    }))

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ contents })
    })

    if (!response.ok) {
      const text = await response.text().catch(() => response.statusText)
      throw new Error(`Provider error: ${text}`)
    }

    const data = await response.json()
    // Gemini response: candidates[0].content.parts[0].text
    const candidate = data.candidates?.[0]
    const part = candidate?.content?.parts?.[0]
    if (!part?.text) {
      throw new Error("Provider error: unexpected Gemini response format")
    }
    return part.text
  }
}

export function getAdapter(providerId: string, apiKey: string) {
  if (!(providerId in PROVIDER_REGISTRY)) {
    throw new Error(`Unknown provider: ${providerId}`)
  }

  const definition = PROVIDER_REGISTRY[providerId as keyof typeof PROVIDER_REGISTRY]
  if (providerId === "gemini") {
    return new GeminiAdapter(definition, apiKey)
  }
  return new GenericRestAdapter(definition, apiKey)
}
