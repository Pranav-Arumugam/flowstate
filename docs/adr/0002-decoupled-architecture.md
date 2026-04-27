# ADR-0002: Decoupled Next.js Frontend + Apollo Server Backend

**Status:** Accepted
**Date:** 2026-04-27
**Deciders:** Pranav (solo project)

---

## Context

FlowState's stack splits across three runtime environments:

- **Browser:** the user's device, running the Next.js React app and Apollo Client
- **Vercel:** runs Next.js Server (server components, page routing, NextAuth API routes)
- **Railway:** runs Apollo Server (GraphQL API, resolvers, Prisma client) and PostgreSQL

## Architecture Debate

The architectural question: should the GraphQL API live as **Next.js API routes on Vercel** (single-deployment Next.js) or as a **separate Apollo Server on Railway** (decoupled architecture)?

Both are valid and widely used in production. This ADR records why FlowState picked the decoupled path.

---

## Decision

Deploy as a **decoupled architecture**:

- Frontend (Next.js) on Vercel
- GraphQL API (Apollo Server) on Railway as a long-running Node process
- PostgreSQL on Railway
- Browser talks to Apollo Server **directly** (cross-origin), with session cookies for auth
- Next.js Server only handles initial page rendering, OAuth flow (NextAuth), and sign-out

---

## Consequences

### Positive

- **No cold starts on the API.** Vercel serverless functions cold-start on each invocation, which can add 1–3 seconds for Prisma-heavy code. A long-running Node process on Railway has zero cold-start cost. Critical for UX on a productivity app where snappiness matters.
- **No serverless execution time limits.** Vercel free tier limits functions to 10s, hobby to 60s. Claude API calls can take 15+ seconds for complex task decomposition. A long-running server has no such limit.
- **No serverless connection pool problems.** Each Vercel function invocation tends to open its own DB connection. Long-running servers reuse a small pool.
- **WebSocket / GraphQL Subscriptions are possible** if real-time features are added later. Vercel serverless cannot host WebSockets.
- **Stronger architectural separation.** Frontend and backend can be scaled, deployed, and reasoned about independently. Closer to how production distributed systems work.
- **Stronger portfolio signal.** A decoupled architecture demonstrates understanding of distributed systems, CORS, cross-origin auth, and deployment topology and i wanted to learn that .

### Negative

- **CORS configuration required.** Browser is on `flowstate.app`, API is on `api.flowstate.app` (or similar). Cookies need `SameSite=None; Secure`, Apollo Server needs CORS configured to allow credentials. More complex than same-origin.
- **Two deployments to manage.** Two CI/CD pipelines, two sets of environment variables, two services to monitor.
- **Slightly higher latency for cross-origin requests** vs same-origin (negligible in practice).
- **More moving parts to debug.** When something breaks, the failure could be in CORS, cookies, the API, the database, or NextAuth — more places to check.

---

## Alternatives Considered

### Single-deployment Next.js (everything on Vercel)

Use Next.js API routes (`/api/graphql`) to host the GraphQL endpoint inside the Next.js app. Single Vercel deployment.

**Strengths:**

- No CORS needed (same origin)
- One deployment, simpler infrastructure
- Tighter integration with NextAuth (session is server-local)
- Standard pattern in the modern Next.js ecosystem

**Rejected because:**

- Cold starts hurt the productivity-app UX where snappy interactions matter
- 10s / 60s function timeouts will conflict with Claude API calls in Phase 2
- WebSocket support would be needed for any real-time feature in the future
- Connection pool exhaustion risk under any traffic

### Frontend and backend on the same platform (e.g. both on Railway)

Host both Next.js and Apollo Server on Railway.

**Rejected because:**

- Vercel's free tier and Next.js optimisations (image optimization, edge caching, ISR) are best-in-class for Next.js frontends
- Railway is better for long-running Node processes, but worse for static asset serving and edge delivery
- Splitting plays to each platform's strengths

---

## Notes for future revisitation

- If Railway's free credit becomes a constraint, evaluate migrating the API to a free Fly.io machine or Render free tier.
- If Phase 2's Claude calls turn out to consistently complete in under 10 seconds, the cold-start argument weakens could revisit single-deployment Next.js then.
- This ADR's CORS and cookie setup will need careful attention during Phase 1. Bugs here are common (and were a real source of issues in ApplyBuddy's cross-origin auth work).
