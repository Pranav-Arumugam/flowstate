import { ApolloServer } from "@apollo/server"
import { startStandaloneServer } from "@apollo/server/standalone"
import { typeDefs } from "./schema/index.js"
import { resolvers } from "./resolvers/index.js"
import { createContext } from "./context/index.js"

// ---
// FlowState GraphQL API
// Phase 1: User auth + Task CRUD
// Auth context will be wired up properly when NextAuth is added.
// For now, the context function returns a stub user for local development.
// ---

const server = new ApolloServer({
  typeDefs,
  resolvers,
})

const { url } = await startStandaloneServer(server, {
  context: createContext,
  listen: { port: 4000 },
})

console.log(`🚀 FlowState API ready at: ${url}`)
console.log(`📊 Open Apollo Sandbox in your browser to send queries.`)
