# ADR-0004: Monorepo with npm workspace

**Status:** Accepted
**Date:** 2026-05-06
**Deciders:** Pranav (solo project)

---

## Context

- "FlowState has multiple services a GraphQL API and a Next.js frontend (later phases).
- Its decoupled architecture means each service has different dependencies and environment configurations.
- Some dependencies, like the Prisma adapter and schema, need to be shared across services."

## Decision

- Initially i planned on npm initalizing both folders and having them install all the packages each folder needed to set up the environment . But i learned that there is another better way to make the same environment with less package size . its called npm workspace which allows to create a seperate workspace
  for the folders within a project.

- FlowState's architecture is decoupled but lives in a single repo.so by adding a workspace for apps/api (for the Apollo Server) and apps/web (for the next.js frontend), i can still install dependencies for the specific environment i.e react , next for frontend and graphql for the server.

- The key benefit: workspaces share a single root-level node_modules. When two services depend on the same package, it's installed once saving disk space and ensuring version consistency.

- In the previous project (ApplyFlow) i had to npm install two times in each folders to setup the environment but whereas in flowstate, the npm install is run in the root folder and all the workspaces under the root folder also runs the npm install which saves time and setting up custom commands.

## Consequences

### Positive

- Single npm install at root installs all workspaces.

- Shared node_modules reduces disk usage and ensures version consistency.

- Atomic commits across services - one PR can update schema, API, and frontend together

- Prisma schema livess at the root and is consumed by any service that needs it.

- Easy to scale the project in future.

### Negative

- Need to insert the --workspace flag and navigate the folder.

- Although the shared dependency is a cool feature . it doesn't happen automatically , they declare what they import , so dependencies get listed in multiple places.

## Alternatives Considered

### Single package.json at the root

- This default tutorial approach of having a single package.json at the root folder that handles all the dependencies needed for the whole project . the problem is that all the dependencies gets mixed overtime.

- Doesn't scale when i add a Next.js frontend.

### Polyrepo (each service in its own GitHub repo)

- Polyrepos isolate each service into its own GitHub repository. This is the standard approach at large companies with hundreds of services and multiple teams clear ownership, independent CI/CD, isolated permissions. For a solo project at FlowState's scale, it's overkill . a single schema change would require coordinated PRs across multiple repos, and sharing the Prisma schema would require publishing it as an npm package or vendoring it. Workspaces give me 90% of polyrepo's benefits with none of the coordination overhead.

### Turborepo / Nx / pnpm workspaces

- Turborepo, Nx, and pnpm workspaces add value at scale such as task caching, parallel builds, dependency graph awareness. With only two services, none of those benefits apply yet. npm workspaces are built into npm itself, require zero additional tooling, and handle FlowState's needs completely. If the project grows to 4+ services and CI/CD becomes slow, migrating to Turborepo is straightforward no architectural changes required.

---

## Notes for future revisitation

- If the project grows in future to more services which would make the CI/CD Pileline slower , I would evaluate Turborepo or Nx for caching .

- If I ever need to publish one package to npm independently, the workspace structure already supports it (no migration needed).

- If a teammate joins and needs different dependencies for their part of the app, workspaces handle that naturally
