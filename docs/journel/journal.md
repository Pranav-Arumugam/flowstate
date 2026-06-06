# FlowState — Dev Journal

> Personal learning log for the FlowState project. Not for recruiters — for me, six months from now, looking back at the engineer I was today.
>
> Format: one entry per working session. Captures what I worked on, what clicked, what struggled, what I want to revisit, and what's next.

---

## Session 1 — 2026-04-27 (afternoon) — GraphQL Fundamentals & Schema Design

### What I worked on

- Learned GraphQL fundamentals from first principles (no tutorial — concept-first)
- Designed FlowState's Phase 1 GraphQL schema: User, Task, Query, Mutation
- Wrote a first-draft schema, got it reviewed, learned what was wrong and why

### What clicked

<!-- TODO: fill in your own — examples of things that genuinely clicked -->
<!-- e.g. "the moment I realised one GraphQL query replaces three REST calls" -->
<!-- e.g. "schema = the menu, resolvers = the kitchen, queries = the order" -->
<!-- Write 2-4 bullet points in your own words. -->

### What I struggled with

<!-- TODO: be honest. what confused you? -->
<!-- examples from the session: -->
<!-- - mixing schema definition with query execution in the first draft -->
<!-- - inner vs outer ! on list types -->
<!-- - first instinct to dump every Phase 3 feature into the Phase 1 schema -->

### Corrections I had to make

<!-- TODO: which mistakes were corrected? -->
<!-- - removed password field (OAuth handles it) -->
<!-- - removed userId from public Task type (internal plumbing) -->
<!-- - split tasks query into two: tasks (list) and task(id:) (single) -->

### What I want to revisit

<!-- TODO: things planted but not yet fully understood -->
<!-- - the N+1 problem and DataLoader -->
<!-- - custom scalars (DateTime) and how they're registered -->

### Senior-dev habits noticed

<!-- TODO: things that came up that I want to internalise -->
<!-- - "every ! is a promise to every client that will ever consume this API" -->
<!-- - mutations return the affected object, not boolean -->
<!-- - schema is a public API, don't leak internal plumbing (userId) -->
<!-- - YAGNI / just-in-time design -->

### For next session

- Fix the architecture diagrams (legend, cookie arrow, merged Apollo box)
- Set up GitHub repo with README, ADRs, dev journal
- Move into Prisma schema design

---

## Session 2 — 2026-04-27 (evening) — Architecture Diagrams & Sign-in / GraphQL Flow

### What I worked on

- Drew the FlowState architecture diagram in Excalidraw (6 components: Browser, Next.js Server, Apollo Server, PostgreSQL, Google, Anthropic)
- Drew two flow diagrams: Flow A (sign-in via NextAuth + Google OAuth), Flow B (authenticated GraphQL request)
- Got detailed critique on each, iterated, fixed
- Worked through 6 quiz questions to verify the architecture clicked
- Deep-dove into the OAuth code-then-token pattern (why two trips to Google, what the `code` is)

### What clicked

<!-- TODO: fill in personally. examples: -->
<!-- - browser talks to Apollo Server directly — Vercel is asleep during normal app use -->
<!-- - cookies are server-set, browser-stored, server-read -->
<!-- - the OAuth code is a one-time receipt, the secret stays server-side -->
<!-- - decoupled architecture ≠ overcomplicated; it's an intentional trade-off -->

### What I struggled with

<!-- TODO: fill in. examples from the session: -->
<!-- - first draft of architecture had the browser going browser → vercel → railway -->
<!-- - confused who sets the cookie (PostgreSQL doesn't, Next.js Server does) -->
<!-- - mixed up Next.js page routes and Apollo GraphQL endpoint (different protections) -->
<!-- - Q6 (single-deployment alternative) — only argued for my friend's plan, didn't articulate what I'd lose -->

### Corrections I had to make

<!-- TODO -->
<!-- - browser → Apollo Server is a direct connection, no Next.js middleman -->
<!-- - flow diagrams should only contain components participating in that flow -->
<!-- - merge two Apollo Server boxes in Flow B (it's one process, not two) -->

### What I want to revisit

<!-- TODO -->
<!-- - CORS and SameSite=None; Secure cookie config (will hit this in Phase 1) -->
<!-- - HttpOnly cookies and the layered defenses against session hijacking -->
<!-- - serverless cold starts and connection pooling in Vercel -->

### Senior-dev habits noticed

<!-- TODO -->
<!-- - trade-off thinking: "what did I give up by not picking the alternative?" -->
<!-- - "secrets never touch the browser" -->
<!-- - "never trust the client" — userId from context.user.id, not from input -->
<!-- - flow diagrams trim to relevant components only -->

### For next session

- Finalise diagrams (apply 3 remaining fixes)
- Commit and push everything to GitHub
- Move into Prisma schema design — the database side that backs the GraphQL schema

---

<!--
TEMPLATE FOR FUTURE SESSIONS — copy this block for each new entry

## Session N — YYYY-MM-DD — [topic]

### What I worked on

### What clicked

### What I struggled with

### Corrections I had to make

### What I want to revisit

### Senior-dev habits noticed

### For next session

---
-->

## Session 3 — 2026-04-30 — [Prima Schema design]

### What I worked on

Prisma schema design.

### What clicked

- Prisma is a object mapper which maps the application objects and database rows , providing typeSaftey and query building and migration tooling.

- NextAuth needs database access so when the callback routes the browser back to the application url , it can insert /update User, Session , Account row right there .

- Graphql Schema describes the shape the clients sees , whereas the Prisma schema describes the actual database with all the machinery to make it work.

- id_token field from the Account table is a signed JWT that google issues during sign-in to prove the user's identity to your server.Google signs it with their private key . My server verifies the signature with Google's public key .This is different from the access_token (which authorises API calls). The id_token identifies the user. NextAuth verifies the signature to confirm the user is who Google says they are.

- Account = the OAuth-provider-specific link record. Most fields exist for tokens we don't use but the standard schema provides.

- VerificationToken = magic-link table. We won't use it but the adapter expects it.
- @@index([col]) = explicit index for fast filtering. Add wherever you frequently filter.
- emailVerified = timestamp, auto-set by Google sign-in.
- @db.Text = PostgreSQL TEXT type — for fields that might hold long values.

### What I struggled with

- understanding the authFlow and how the each user data is being stored and allows them to sign in for flowstate.

- what are Indexes in database and why does it matter.

### Corrections I had to make

### What I want to revisit

### Senior-dev habits noticed

### For next session

## Session 4 — 2026-05-01 — [Prima Schema design Migration]

### What I worked on

Prisma schema design.

### What clicked

- Prisma is a object mapper which maps the application objects and database rows , providing typeSaftey and query building and migration tooling.

- NextAuth needs database access so when the callback routes the browser back to the application url , it can insert /update User, Session , Account row right there .

- Graphql Schema describes the shape the clients sees , whereas the Prisma schema describes the actual database with all the machinery to make it work.

- id_token field from the Account table is a signed JWT that google issues during sign-in to prove the user's identity to your server.Google signs it with their private key . My server verifies the signature with Google's public key .This is different from the access_token (which authorises API calls). The id_token identifies the user. NextAuth verifies the signature to confirm the user is who Google says they are.

- Account = the OAuth-provider-specific link record. Most fields exist for tokens we don't use but the standard schema provides.

- VerificationToken = magic-link table. We won't use it but the adapter expects it.
- @@index([col]) = explicit index for fast filtering. Add wherever you frequently filter.
- emailVerified = timestamp, auto-set by Google sign-in.
- @db.Text = PostgreSQL TEXT type — for fields that might hold long values.

### What I struggled with

- understanding the authFlow and how the each user data is being stored and allows them to sign in for flowstate.

- what are Indexes in database and why does it matter.

- navigated a multi-layer compatibility issue between Prisma 7's new ESM-first generator and Next.js 16's Turbopack, resolving it through serverExternalPackages configuration

### Corrections I had to make

### What I want to revisit

### Senior-dev habits noticed

### For next session

## Session 4 — 2026-05-01 — [Adding Session Provider]

### What I worked on

### What clicked

### What I struggled with

### Corrections I had to make

### What I want to revisit

### Senior-dev habits noticed

### For next session
