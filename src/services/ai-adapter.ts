     1|import { PROVIDER_REGISTRY, type AIProviderDefinition } from "~/lib/ai-providers"
     2|import type { ChatMessage } from "~/services/openai-chat-service"
     3|
     4|function toOpenAiRole(role: string): string {
     5|  return role === "agent" ? "user" : role
     6|}
     7|
     8|export class GenericRestAdapter {
     9|  constructor(private definition: AIProviderDefinition, private apiKey: string) {}
    10|
    11|  async send(messages: ChatMessage[], model: string) {
    12|    const url = `${this.definition.baseUrl}${this.definition.endpoints.chat}`
    13|
    14|    const body = {
    15|      model: model,
    16|      messages: messages.map(m => ({ role: toOpenAiRole(m.role), content: m.content }))
    17|    }
    18|
    19|    const response = await fetch(url, {
    20|      method: "POST",
    21|      headers: {
    22|        "Authorization": `Bearer ${this.apiKey}`,
    23|        "Content-Type": "application/json"
    24|      },
    25|      body: JSON.stringify(body)
    26|    })
    27|
    28|    if (!response.ok) {
    29|      throw new Error(`Provider error: ${response.statusText}`)
    30|    }
    31|
    32|    const data = await response.json()
    33|    return data.choices[0].message.content
    34|  }
    35|}
    36|
    37|export class GeminiAdapter {
    38|  constructor(private definition: AIProviderDefinition, private apiKey: string) {}
    39|
    40|  async send(messages: ChatMessage[], model: string) {
    41|    const url = `${this.definition.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`
    42|
    43|    const contents = messages.map(m => ({
    44|      role: toOpenAiRole(m.role),
    45|      parts: [{ text: m.content }]
    46|    }))
    47|
    48|    const response = await fetch(url, {
    49|      method: "POST",
    50|      headers: {
    51|        "Content-Type": "application/json"
    52|      },
    53|      body: JSON.stringify({ contents })
    54|    })
    55|
    56|    if (!response.ok) {
    57|      const text = await response.text().catch(() => response.statusText)
    58|      throw new Error(`Provider error: ${text}`)
    59|    }
    60|
    61|    const data = await response.json()
    62|    // Gemini response: candidates[0].content.parts[0].text
    63|    const candidate = data.candidates?.[0]
    64|    const part = candidate?.content?.parts?.[0]
    65|    if (!part?.text) {
    66|      throw new Error("Provider error: unexpected Gemini response format")
    67|    }
    68|    return part.text
    69|  }
    70|}
    71|
    72|export function getAdapter(providerId: string, apiKey: string) {
    73|  if (!(providerId in PROVIDER_REGISTRY)) {
    74|    throw new Error(`Unknown provider: ${providerId}`)
    75|  }
    76|
    77|  const definition = PROVIDER_REGISTRY[providerId as keyof typeof PROVIDER_REGISTRY]
    78|  if (providerId === "gemini") {
    79|    return new GeminiAdapter(definition, apiKey)
    80|  }
    81|  return new GenericRestAdapter(definition, apiKey)
    82|}
    83|
