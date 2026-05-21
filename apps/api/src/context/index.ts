import { prisma } from "../lib/prisma.js"
import type { StandaloneServerContextFunctionArgument } from "@apollo/server/standalone"

// Singleton Prisma client — created once, reused across requests.
// Multiple PrismaClient instances would exhaust the database connection pool.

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
