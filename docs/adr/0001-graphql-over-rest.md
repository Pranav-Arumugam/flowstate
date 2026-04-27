# ADR-0001: Use GraphQL over REST for the API Layer

**Status:** Accepted
**Date:** 2026-04-27
**Deciders:** Pranav (solo project)

---

## Context

FlowState is a productivity app where the dashboard surfaces nested, related data: the logged-in user, their tasks, and (in later phases) AI-generated subtasks, focus timer history, and distraction logs.

In a previous MERN project (ApplyFlow), I encountered the classic problems of REST APIs at scale:

- **Overfetching** - the user-indicator component only needed `name` and `email`, but `GET /api/users/:id` returned the entire user object, including fields the client didn't display.

- **Underfetching** - rendering a single dashboard and analysis report required three separate REST calls (user details, jobs, interviews) which the frontend had to stitch together. Each round trip cost real latency on poor mobile connections.

The REST patterns to mitigate these - BFF(Backend for Frontend) aggregation endpoints, sparse fieldset query parameters - partially help but introduce their own problems (endpoint explosion, no standard contract, still backend-controlled response shape).

---

## Decision

Use **Apollo Server + GraphQL** for FlowState's API layer.

- One `/graphql` endpoint
- Schema-first design with strongly typed SDL
- Client (Apollo Client) declares exact response shape per request
- Mutations return the affected object, not boolean success

---

## Consequences

### Positive

- **Single round trip for the dashboard.** `currentUser { name, email, tasks { ... } }` returns user + tasks in one request. The 3-controller stitch problem is eliminated architecturally.

- **Client-controlled response shape.** Each component asks for exactly the fields it renders. No overfetching.

- **Strong typing end to end.** The schema generates TypeScript types for both client and server. Type drift between API and consumers becomes a compile error, not a runtime bug.

- **Self-documenting API.** GraphiQL / Apollo Studio give interactive schema exploration without writing API docs.

- **Single endpoint scales with features.** New screens don't require new endpoints — they compose existing types.

### Negative

- **Learning curve.** I haven't built a GraphQL API before. Schema design, resolvers, context functions, and the Apollo Server lifecycle are all new.

- **N+1 query problem.** Naive resolvers for related fields fire one DB query per parent record. Mitigated by `DataLoader`, but adds complexity.

- **Caching is harder than REST.** No HTTP-level caching by URL. Apollo Client provides normalized in-memory caching, but CDN-level caching of GraphQL is non-trivial.

- **More setup than REST for trivial endpoints.** A simple "ping" endpoint is heavier in GraphQL than REST.

- **Smaller ecosystem of tooling for some integrations** compared to mature REST tooling.

---

## Alternatives Considered

### REST with BFF aggregation endpoints

Build custom endpoints per screen (e.g. `/api/dashboard/:userId` that returns user + tasks composed). This is a real industry pattern (Netflix's BFF architecture).

**Rejected because:**

- Still overfetches : backend still decides the response shape
- Endpoint explosion as features grow (new screen = new endpoint)
- No standard contract : each endpoint is bespoke
- No auto-generated types

### tRPC

End-to-end typesafe RPC for TypeScript monorepos. Very popular in the Next.js ecosystem.

**Rejected because:**

- I want to learn the industry-standard typed API layer (GraphQL has broader market relevance for jobs)
- tRPC ties client and server tightly to TypeScript . GraphQL is language-agnostic
- GraphQL has stronger interview signal for the UK junior/grad market I'm targeting

### REST with sparse fieldsets (e.g. `?fields=name,email`)

Standard REST with a query parameter to select fields.

**Rejected because:**

- Reinvents GraphQL badly, one query parameter at a time
- Doesn't solve nested data (interviews of jobs of users)
- No type safety on the field selection

---

## Notes for future revisitation

- If the project ever grows to need WebSocket real-time updates, GraphQL Subscriptions are a natural fit - this strengthens the GraphQL choice over alternatives.
- If at any point a single screen needs _only_ one piece of data with no nesting, REST would be simpler. Worth tracking whether GraphQL feels heavyweight for parts of the app.
- The N+1 mitigation via DataLoader will get its own ADR when implemented.
