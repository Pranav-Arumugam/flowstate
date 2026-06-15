import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import { ApolloServer } from "@apollo/server"
import { expressMiddleware } from "@as-integrations/express5"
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

const app = express()

const PORT = process.env.PORT || 4000

const corsOptions = {
  origin: ["http://localhost:3000", "https://flowstate-web-liard.vercel.app"],
  credentials: true,
}
app.use(cors(corsOptions))

app.use(cookieParser())

app.use(express.json())

const server = new ApolloServer({
  typeDefs,
  resolvers,
})

await server.start()

app.use(
  "/",
  expressMiddleware(server, {
    context: createContext,
  }),
)

app.listen(PORT, () => {
  console.log(` FlowState API ready at: http://localhost:${PORT}/`)
})
