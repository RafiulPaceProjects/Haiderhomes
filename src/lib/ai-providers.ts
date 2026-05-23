import { z } from "zod"

export const AIProviderDefinitionSchema = z.object({
  name: z.string(),
  baseUrl: z.string().url(),
  endpoints: z.object({
    chat: z.string()
  }),
  defaultModel: z.string()
})

export type AIProviderDefinition = z.infer<typeof AIProviderDefinitionSchema>

export const PROVIDER_REGISTRY = {
  openai: {
    name: "OpenAI",
    baseUrl: "https://api.openai.com/v1",
    endpoints: { chat: "/chat/completions" },
    defaultModel: "gpt-4o"
  },
  moonshot: {
    name: "Moonshot Kimi",
    baseUrl: "https://api.moonshot.cn/v1",
    endpoints: { chat: "/chat/completions" },
    defaultModel: "moonshot-v1-8k"
  },
  gemini: {
    name: "Google Gemini",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta",
    endpoints: { chat: "/models/gemini-1.5-flash:generateContent" },
    defaultModel: "gemini-1.5-flash"
  }
} satisfies Record<string, AIProviderDefinition>
