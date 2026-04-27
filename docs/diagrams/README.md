# Diagrams

PNG exports of architecture and flow diagrams from Excalidraw.

## Files

- `01-architecture.png` - Complete system architecture (6 components: Browser, Vercel/Next.js, Railway/Apollo, PostgreSQL, Google, Anthropic)
- `02-flow-signin.png` - Sign-in flow via NextAuth + Google OAuth (Flow A)
- `03-flow-create-task.png` - Authenticated GraphQL request flow (Flow B)

## Conventions

- 🟧 User device (browser)
- 🟪 Vercel deployment
- 🟩 Railway deployment
- 🟦 Google OAuth
- 🟫 Anthropic
- Solid arrows: synchronous request/response
- Dashed arrows: internal data flow within a deployment
