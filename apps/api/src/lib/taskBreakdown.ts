import { GraphQLError } from "graphql"
import { anthropic } from "./anthropic.js"

export async function getTaskBreakdown(
  taskTitle: string,
): Promise<{ title: string }[]> {
  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 300,
    system:
      'You break tasks into 3-5 concrete, single-action steps. Each step starts with a verb and names one action. Respond with ONLY a JSON array of objects, each with a "title" key. No preamble, no markdown, no explanation.',
    messages: [
      { role: "user", content: `Break down this task : ${taskTitle}` },
      { role: "assistant", content: "[" },
    ],
  })

  if (message.stop_reason === "end_turn") {
    throw new GraphQLError("AI response was cut off", {
      extensions: {
        code: "AI_RESPONSE_CUTOFF",
      },
    })
  }

  if (message.stop_reason === "max_tokens") {
    throw new GraphQLError(
      "AI response exceeded max tokens try after 4 hours",
      {
        extensions: {
          code: "AI_RESPONSE_MAX_TOKENS",
        },
      },
    )
  }

  if (message.stop_reason === "pause_turn") {
    throw new GraphQLError("AI response was paused", {
      extensions: {
        code: "AI_RESPONSE_PAUSED",
      },
    })
  }

  const rawText = message.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("")

  return parseSuggestion("[" + rawText)
}

function parseSuggestion(raw: string): { title: string }[] {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch (e) {
    throw new GraphQLError("Failed to parse suggestion JSON", {
      extensions: {
        code: "AI_PARSE_ERROR",
      },
    })
  }

  if (!Array.isArray(parsed))
    throw new GraphQLError("Parsed suggestion is not an array", {
      extensions: {
        code: "AI_PARSE_ERROR",
      },
    })

  if (parsed.length === 0)
    throw new GraphQLError("Parsed suggestion is empty", {
      extensions: {
        code: "AI_PARSE_ERROR",
      },
    })

  const truncated = parsed.length > 8 ? parsed.slice(0, 8) : parsed

  const titles = truncated
    .filter(
      (s): s is { title: string } =>
        typeof s === "object" &&
        s !== null &&
        "title" in s && // your check
        typeof (s as any).title === "string" && // not a number/object/null
        (s as any).title.trim().length > 0, // not empty whitespace
    )
    .map((s) => ({ title: s.title.trim().slice(0, 200) }))

  if (titles.length === 0)
    throw new GraphQLError("No valid titles found in the parsed suggestion", {
      extensions: {
        code: "AI_PARSE_ERROR",
      },
    })

  if (titles.length < truncated.length) {
    console.warn(
      `Dropped ${truncated.length - titles.length} malformed suggestion(s)`,
    )
  }

  return titles
}
