import { PrismaClient } from "../../../../generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import type { StandaloneServerContextFunctionArgument } from "@apollo/server/standalone"

// ---
// Context is created fresh for every GraphQL request.
// Resolvers receive this object and use it to:
//   - Access the database (context.prisma)
//   - Know who's logged in (context.user)
//
// REAL AUTH WILL BE ADDED LATER: when NextAuth is set up, the context
// function will:
//   1. Read the session cookie from the request headers
//   2. Look up the session in the Session table
//   3. Set context.user to the authenticated user (or null)
//
// FOR NOW: we use a stub user so you can test resolvers locally.
// This means EVERYONE who hits the API gets the same identity.
// We'll fix this when auth is wired up — that's an entire future session.
// ---

// Prisma 7 with the new prisma-client generator requires an explicit driver adapter.
// PrismaPg connects Prisma to PostgreSQL via the `pg` driver.
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
})

// Singleton Prisma client — created once, reused across requests.
// Multiple PrismaClient instances would exhaust the database connection pool.
const prisma = new PrismaClient({ adapter })

export type Context = {
  prisma: typeof prisma
  user: { id: string; email: string; name: string | null } | null
}

export async function createContext(
  _args: StandaloneServerContextFunctionArgument,
): Promise<Context> {
  // STUB USER for local development.
  // Replace this entire block when NextAuth is added.
  const STUB_USER_EMAIL = "dev@flowstate.local"

  let user = await prisma.user.findUnique({
    where: { email: STUB_USER_EMAIL },
  })

  // Auto-create the stub user if missing (only for local dev convenience)
  if (!user) {
    user = await prisma.user.create({
      data: {
        email: STUB_USER_EMAIL,
        name: "Dev User",
      },
    })
    console.log(`✨ Created stub dev user: ${user.email}`)
  }

  return {
    prisma,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
  }
}
