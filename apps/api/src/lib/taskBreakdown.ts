import "dotenv/config"
import { ChatAnthropic } from "@langchain/anthropic"
import { ChatPromptTemplate } from "@langchain/core/prompts"
import { z } from "zod"
import { GraphQLError } from "graphql"

// Zod schema for validating the individual task breakdown
const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
})

// Zod schema for validating the array of task breakdowns
const taskBreakdownSchema = z.object({
  suggestions: z
    .array(taskSchema)
    .min(1, "At least one suggestion is required")
    .max(8),
})

// Model and prompt setup for task breakdown

// Prompting the model to break down task - next integration adding engergy and focus to the prompt to help with ADHD users
const prompt = `You are a task breakdown assistant helping someone with ADHD and task paralysis. Break the task into small, concrete, single-action steps. Each step is a short imperative phrase of 3 to 8 words starting with a verb. No explanations, parentheticals, or semicolons.

Respond as a JSON object of exactly this shape:
{{ "suggestions": [ {{ "title": "Pick up clothes" }}, {{ "title": "Wipe down surfaces" }} ] }}

Each suggestion MUST be an object with a "title" field and never a bare string.

Task: {taskTitle}`

// added the task title to the prompt template to be used in the model invocation to reduce hallucinations and improve the quality of the breakdown

// Create a prompt template using the task title
const promptTemplate = ChatPromptTemplate.fromTemplate(prompt)

const model = new ChatAnthropic({
  model: "claude-haiku-5-5",
  maxRetries: 2, // built-in retry for transient errors like network issues or rate limits
})

const llm = model.withStructuredOutput(taskBreakdownSchema)

const chain = promptTemplate.pipe(llm)

/**
 *
 * @param taskTitle
 * @param maxAttempts
 * @returns
 *
 * Invokes the task breakdown model with retry logic for handling content-layer parsing failures. If the model fails to parse the output, it will retry up to `maxAttempts` times before throwing the last encountered error.
 *
 */

async function invokeWithRetry(taskTitle: string, maxAttempts = 3) {
  // Track the last error encountered during parsing failures
  let lastError: unknown

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await chain.invoke({ taskTitle }) // successful invocation, return the result
    } catch (error: any) {
      // schema mismatch poses either as a Langchain's OUTPUT_PARSING_FAILURE or a ZodError. so should retry in these cases.
      const isParseFailure = error?.lc_error_code === "OUTPUT_PARSING_FAILURE"

      // if the error is not a parsing failure , throw the error immediately without retrying
      if (!isParseFailure) throw error // Transport error

      lastError = error
      console.warn(
        `Parse failed (attempt ${attempt} of ${maxAttempts}), retyring....`,
      )
    }
  }
  throw lastError
}

// --------------------------Function to get task breakdown from the model---------------------------

export async function getTaskBreakdown(
  taskTitle: string,
): Promise<{ title: string }[]> {
  let response: z.infer<typeof taskBreakdownSchema>
  try {
    response = await invokeWithRetry(taskTitle)
  } catch (error: any) {
    if (error?.status === 429) {
      throw new GraphQLError("Too many requests . Please try again later.", {
        extensions: {
          code: "AI_RATE_LIMITED",
        },
      })
    }

    if (error?.lc_error_code === "OUTPUT_PARSING_FAILURE") {
      console.error("Breakdown parse failed:", error)
      throw new GraphQLError(
        "Could not generate a valid breakdown . Try again",
        {
          extensions: { code: "AI_PARSE_ERROR" },
        },
      )
    }
    // Least specific error
    console.error("AI Breakdown failed:", error)
    throw new GraphQLError(
      "Breakdown service is unavailable. Please try again later.",
      {
        extensions: {
          code: "AI_UNAVAILABLE",
        },
      },
    )
  }

  return response.suggestions
}
