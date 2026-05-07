# ADR-0005: Apollo Server V5 over V4

**Status:** Accepted
**Date:** 2026-05-08
**Deciders:** Pranav (solo project)

---

## Context

- FlowState was initially scaffolded with Apollo server v4 but the Apollo Server v4 has reached its EOL on January 2026 based on the information npm deprecated warning provided .

## Decision

- Upgrade to Apollo Server v5 immediately upon catching v4's deprecation warning during initial install. The migration cost is near-zero now (one dependency change, no API code changes) but would compound the longer the project runs on the deprecated version.

## Consequences

### Positive

- Continued security patches : v4 will not receive security fixes for new vulnerabilities but v5 will.
- Better Node 20+ ecosystem alignment

### Negative

- Tutorials and Stack Overflow solutions for specific scenario are all in v4 than v5.
- Newer Version is less battle tested hence might have more chance of bugs.

## Alternatives Considered

### GraphQL Yoga

- GraphQL Yoga is actively developed, faster, lighter than Apollo, and considered the modern alternative. I didn't pick it because Apollo's brand recognition is stronger in the UK job market interviewers know Apollo immediately. For a portfolio project, that recognisability matters more than marginal performance benefits I won't notice at my scale.

### Mercurius

- Mercurius is faster than Apollo for low-latency workloads, but it's tightly coupled to Fastify rather than being framework-agnostic. My architecture (Apollo on standalone, with Next.js as a separate service) doesn't benefit from Fastify-coupling. For high-throughput, latency-sensitive APIs at scale, Mercurius would be worth evaluating but FlowState isn't up for that.

---

## Notes for future revisitation

- if GraphQL Yoga or Mercurius provide more flexibility and built-in features than Apollo i might reconsider .
