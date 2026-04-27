# Architecture Decision Records (ADRs)

This folder contains records of significant technical decisions made during FlowState's development.

## Why ADRs?

Six months from now, "why did we pick X?" should have a clear answer.
Easy for my interview prep .

ADRs capture:

- **Context** : what was the situation that required a decision?
- **Decision** : what did we choose?
- **Consequences** : what does this choice cost and gain?
- **Alternatives considered** : what was rejected, and why?

ADRs are written **at the time of the decision**, when the reasoning is fresh.

## When to write a new ADR

- Choosing between architectural alternatives (e.g. GraphQL vs REST)
- Selecting a major dependency (e.g. Prisma vs Drizzle)
- Making a structural choice (e.g. monorepo vs polyrepo)
- Anything that, if changed later, would be expensive

## Format

ADRs are numbered sequentially: `0001-`, `0002-`, etc. Once an ADR is accepted, **don't edit it** supersede it with a new ADR if the decision changes. The history is the value.

## Status values

- **Proposed** — under consideration
- **Accepted** — decision made, implementing
- **Superseded by ADR-XXXX** — replaced by a later decision
- **Deprecated** — no longer relevant

## Index

- [ADR-0001: Use GraphQL over REST](0001-graphql-over-rest.md)
- [ADR-0002: Decoupled Next.js + Apollo Server architecture](0002-decoupled-architecture.md)
