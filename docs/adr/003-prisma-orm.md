# ADR-0003: Prisma ORM and Schema Design

**Status:** Accepted
**Date:** 2026-05-01
**Deciders:** Pranav (solo project)

---

## Context

- I am Building a database that holds the users daily tasks. These tasks will be divided into sub tasks (implementation in later phases).The Dashboard for the users mostly contain their tasks which would the main focus. so it going to be Read dependent database with fast
  data loading and to achieve that working with indexes on user scoped database search would speed up the query by a significant time .

- I have worked on MongoDB before on my ApplyFlow project so i have experience working with databases but not just relational.

- The database layer needs to handle relational data with multiple foreign keys (User -> Task , User -> Account etc.) so a relational database was the right choice.

## Decision

- Using Prisma 7 as the ORM for FlowState's PostgreSQL database, with the new prisma-client generator and a versioned migration workflow via prisma migrate dev. Schema lives in prisma/schema.prisma, configuration in prisma.config.ts, and connection details in .env.

- Prisma client (which queries the database) and The Database source connection are all handled by prisma by using its config file which holds all the information including the schema file and migration files.

- Phase 2 onwards will introduce significant schema changes (subtasks, focus sessions, distractions). Prisma's migration workflow captures each change as a versioned, replayable file committed to git. Running prisma migrate dev keeps my Railway database in sync with whatever's in schema.prisma

## Consequences

### Positive

- Schema first Design makes you really think about the design and what your database really needs to work efficiently.

- The Migration workflow has a history of the all changes we have done to database day in day out so i can look back at them and even rollback to the previous one if the new implemenation failed or didn't meet the expectation .

- Prisma provides its own visual Editor: Prisma Studio, which has visualize the database so you can work around them and actual see how the database is going to be rather than just mental image . its opens the gate to debugging in a whole new way.

### Negative

- The docs where biased towards using their own postgresql so kind of had to work by way around it to make it work for my project.

- Every Schema changes requires regenerating the client which seems like an extra step everytime implementing new update .

## Alternatives Considered

### Raw SQL with `pg` driver

- This traditional approach of With raw SQL, I would have to parse results into TypeScript types manually, manage migrations by hand, and have no rollback safety net.

- There was too much to do by myself and since considering options that provided more control and ease over the database this one was rejected.

### Drizzle ORM

- Drizzle has performance advantages — faster queries, no codegen step, direct TypeScript inference. But for FlowState's scale which is a a portfolio project, not a high-traffic app ,so those gains are invisible. Prisma's schema DSL, robust auto-completion, mature migration tooling, and Prisma Studio for debugging are concrete daily wins that matter at my current stage. I optimised for learning velocity over runtime performance.

### TypeORM

- The Rein of TypeORM was ended few years back with ORM's like Drizzle and Prisma dominating the market.In order to stick with the currrent market's requirements and familiar technologies i had to reject TypeORM and I prefer schema declarations ove decorator based class definitions .

---

## Notes for future revisitation

- I would Definitely choose Drizzle in High performance application with a lot of edge functions to handle or in applications with heavy analytics or reporting workloads where Prisma's query builder might fell limiting and making the applicaion relatively slow.

- If Prisma's commercial direction continues pushing their hosted Postgres aggressively over supporting other databases well, I'd reconsider. Their docs already nudge users toward Prisma Postgres — if that vendor pressure becomes more invasive (e.g. paywall features that used to be free), the migration cost to Drizzle would be worth paying."
