import { getTaskBreakdown } from "./lib/taskBreakdown.js"

async function run() {
  for (let i = 1; i <= 10; i++) {
    console.log(`\n=== Run ${i} ===`)
    try {
      const suggestions = await getTaskBreakdown("Deep cleaning my room")
      suggestions.forEach((s) => console.log(" •", s.title))
    } catch (err: any) {
      console.error(
        `Run ${i} FAILED:`,
        err?.extensions?.code ?? err?.message ?? err,
      )
    }
  }
}

run()
