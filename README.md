# FlowState

> A focus and task management app for ADHD brains. Breaks overwhelming tasks into manageable micro-steps using Claude AI.

🚧 **Currently in development - Phase 1: Foundation**

<!-- TODO: Add live demo link once deployed -->
<!-- TODO: Add demo video / GIF -->

---

## The Problem

Task initiation paralysis is one of the hardest parts of living with ADHD. Knowing _what_ to do isn't the problem - getting _started_ is. FlowState addresses this by:

- Breaking overwhelming tasks into small, concrete micro-steps using AI
- Recommending a single "do this right now" action based on energy and time
- Providing dopamine feedback through completion animations and streaks
- Detecting hyperfocus and prompting healthy breaks

---

## Tech Stack

| Layer    | Technology                                 | Why                                                         |
| -------- | ------------------------------------------ | ----------------------------------------------------------- |
| Frontend | Next.js 14 (App Router) + TypeScript       | Server components, file-based routing, type safety          |
| Styling  | Tailwind CSS + Framer Motion               | Utility-first CSS + smooth animations for dopamine feedback |
| API      | Apollo Server (GraphQL)                    | Single typed endpoint, eliminates over/underfetching        |
| Database | PostgreSQL + Prisma ORM                    | Relational data with type-safe queries                      |
| Auth     | NextAuth.js (Google OAuth)                 | Battle-tested OAuth, no password handling                   |
| AI       | Anthropic Claude API                       | Task decomposition                                          |
| Hosting  | Vercel (frontend) + Railway (backend + DB) | Free tiers, decoupled deployment                            |
| CI/CD    | GitHub Actions                             | Automated testing + deployment                              |
| Testing  | Vitest (unit) + Playwright (E2E)           | TypeScript-native + browser automation                      |

---

## Architecture

<!-- TODO: Embed docs/diagrams/01-architecture.png here -->

The application uses a **decoupled architecture** : frontend and backend are deployed as independent services. See [ADR-0002](docs/adr/0002-decoupled-architecture.md) for the rationale.

**Sign-in flow:** see [docs/diagrams/02-flow-signin.png](docs/diagrams/02-flow-signin.png)

**Authenticated request flow:** see [docs/diagrams/03-flow-create-task.png](docs/diagrams/03-flow-create-task.png)

---

## Key Engineering Decisions

All major decisions are documented as Architecture Decision Records (ADRs) in [`docs/adr/`](docs/adr/):

- [ADR-0001: Use GraphQL over REST](docs/adr/0001-graphql-over-rest.md)
- [ADR-0002: Decoupled Next.js + Apollo Server architecture](docs/adr/0002-decoupled-architecture.md)

<!-- TODO: Add more ADRs as decisions are made -->
<!-- ADR-0003: Prisma over raw SQL / other ORMs -->
<!-- ADR-0004: NextAuth over rolled JWT auth -->
<!-- ADR-0005: How DataLoader solves the N+1 problem -->

---

## Roadmap

- [ ] **Phase 1 - Foundation:** Google OAuth, Task CRUD via GraphQL, basic dashboard
- [ ] **Phase 2 - Core AI:** Task decomposition with Claude, "do this now" recommendations
- [ ] **Phase 3 - ADHD Features:** Focus timer with hyperfocus alerts, "I'm overwhelmed" mode, distraction log
- [ ] **Phase 4 - Polish:** Dopamine animations, streaks, full CI/CD with branch protection, E2E tests, demo video

---

## Getting Started Locally

<!-- TODO: Fill in once Phase 1 is set up -->

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or use Railway in development)
- A Google OAuth client ID (free)
- An Anthropic API key (Phase 2 onwards)

### Installation

```bash
# (Will be filled in once the project is set up)
git clone https://github.com/Pranav-Arumugam/flowstate.git
cd flowstate
# ...
```

### Environment Variables

<!-- TODO: Document required env vars when Phase 1 lands -->

---

## Project Structure

```
flowstate/
├── apps/
│   ├── web/              # Next.js 14 frontend
│   └── api/              # Apollo Server backend
├── docs/
│   ├── adr/              # Architecture Decision Records
│   ├── diagrams/         # Architecture and flow diagrams
│   ├── schema/           # GraphQL and Prisma schema docs
│   └── journal/          # Development journal (private — not committed)
├── .github/
│   └── workflows/        # CI/CD pipelines
└── README.md
```

<!-- Note: structure is provisional. May change as we set up monorepo tooling. -->

---

## Development Approach

This project follows **Agile principles** adapted for solo work:

- Phased delivery - each phase ships working software
- Small, atomic commits with descriptive messages
- Branch-per-feature with PRs (even on solo work, for review discipline)
- ADRs for decisions, dev journal for learning
- CI/CD from day one, not as an afterthought

---

## License

MIT
