import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "" })

const globalForAnthropic = globalThis as unknown as {
  anthropic: Anthropic | undefined
}

export const anthropic = globalForAnthropic.anthropic ?? client

if (process.env.NODE_ENV !== "production") globalForAnthropic.anthropic = client
