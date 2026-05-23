import { PROVIDER_REGISTRY } from "./ai-providers"

describe("ai-providers", () => {
  it("should have registry definitions", () => {
    expect(PROVIDER_REGISTRY.openai).toBeDefined()
    expect(PROVIDER_REGISTRY.moonshot).toBeDefined()
    expect(PROVIDER_REGISTRY.gemini).toBeDefined()
  })

  it("should have correct base URLs", () => {
    expect(PROVIDER_REGISTRY.openai.baseUrl).toBe("https://api.openai.com/v1")
    expect(PROVIDER_REGISTRY.moonshot.baseUrl).toBe("https://api.moonshot.cn/v1")
  })
})
