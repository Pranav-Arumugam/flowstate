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
const prompt = `You are a task breakdown assistant and you are dealing with an adhd person who is dealing with task paralysis . Your job is to take a high-level task provided by the user and break it down into smaller, manageable subtasks. Each subtask should be clear, actionable, and specific. Here is the task: {taskTitle}`

// Create a prompt template using the task title
const promptTemplate = ChatPromptTemplate.fromTemplate(prompt)

const model = new ChatAnthropic({
  model: "claude-haiku-5-5",
  maxRetries: 2,
})

const llm = model.withStructuredOutput(taskBreakdownSchema)

const chain = promptTemplate.pipe(llm)

// --------------------------Function to get task breakdown from the model---------------------------

export async function getTaskBreakdown(
  taskTitle: string,
): Promise<{ title: string }[]> {
  let response: z.infer<typeof taskBreakdownSchema>
  try {
    response = await chain.invoke({ taskTitle })
  } catch (error: any) {
    if (error?.status === 429) {
      throw new GraphQLError("Too many requests . Please try again later.", {
        extensions: {
          code: "AI_RATE_LIMITED",
        },
      })
    }

    if (error instanceof z.ZodError) {
      console.error("Schema validation Error: ", error.issues)
      throw new GraphQLError("Could not generate a valid breakdown", {
        extensions: {
          code: "AI_PARSE_ERROR",
        },
      })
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
