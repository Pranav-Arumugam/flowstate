import { prisma } from "../lib/prisma.js"
import type { StandaloneServerContextFunctionArgument } from "@apollo/server/standalone"
import type { ExpressContextFunctionArgument } from "@as-integrations/express5"

// Singleton Prisma client  created once, reused across requests.
// Multiple PrismaClient instances would exhaust the database connection pool.

export type Context = {
  prisma: typeof prisma
  user: { id: string; email: string; name: string | null } | null
}

export async function createContext({
  req,
}: ExpressContextFunctionArgument): Promise<Context> {
  // Extracting the session token cookie set by NextAuth.

  const sessionToken =
    req.cookies["__Secure-authjs.session-token"] ??
    req.cookies["authjs.session-token"]

  if (!sessionToken) {
    return { prisma, user: null }
  }

  // Looking up the session in the database, including the associated user.
  const session = await prisma.session.findUnique({
    where: { sessionToken },
    include: { user: true },
  })

  // if no session is found, or if the session has expired, return null user in context.
  if (!session || session.expires < new Date()) {
    return { prisma, user: null }
  }

  return {
    prisma,
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
    },
  }
}
