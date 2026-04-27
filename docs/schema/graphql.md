# FlowState — Phase 1 GraphQL Schema

> Designed: 2026-04-27. Pre-implementation. Will be translated to actual SDL in `apps/api/src/schema.graphql` when Phase 1 development starts.

---

## Schema (SDL)

```graphql
# Custom scalars
scalar DateTime

# Types
type User {
  id: ID!
  email: String!
  name: String!
  image: String # nullable Google doesn't always provide a profile picture
  createdAt: DateTime!
  tasks: [Task!]! # accessed via the graph resolved on demand
}

type Task {
  id: ID!
  title: String!
  description: String # nullable because not all tasks need detail
  completed: Boolean!
  createdAt: DateTime!
  # No userId field that's internal plumbing, Context function deals with it.
  # If a client ever needs the owner: expose `user: User!`
}

# Inputs
input CreateTaskInput {
  title: String!
  description: String
  # No `completed` - defaults to false on the server
  # No `userId` - comes from session context, never the client
}

input UpdateTaskInput {
  title: String
  description: String
  completed: Boolean
  # All fields optional - clients send only what they're changing
}

# Queries
type Query {
  currentUser: User # nullable user might not be logged in
  tasks: [Task!]! # logged-in user's tasks
  task(id: ID!): Task # nullable task might not exist
}

# Mutations
type Mutation {
  createTask(input: CreateTaskInput!): Task!
  updateTask(id: ID!, input: UpdateTaskInput!): Task!
  deleteTask(id: ID!): Task! # returns the deleted task for undo support
}
```

---

## Design notes

### Nullability decisions

- `currentUser: User` is nullable because "not logged in" is a valid state. Clients distinguish authenticated vs unauthenticated by checking `data.currentUser`.

- `tasks: [Task!]!` is fully non-null. The resolver throws on unauthenticated calls (errors go in the `errors` channel, not nullability). On success, an empty list is `[]`, never `null`.

- `image` on User is nullable because Google doesn't always provide one.

- `description` on Task is nullable — not every task needs detail.

### Why no `userId` on `Task`

The GraphQL schema is a **public API**. `userId` is an internal foreign key - clients never need it (they're already authenticated as that user). Exposing it would couple the API shape to the database shape, which is bad practice. If a client ever needs the owning user (e.g. shared tasks in Phase 4), expose `user: User!` instead.

### Why mutations return the affected object

Returning `Task!` from `deleteTask` instead of `Boolean` enables:

- Optimistic UI updates with rollback if the mutation fails
- Undo flows ("Task deleted - Undo?")
- Cache consistency for Apollo Client
- Consistency with `createTask` and `updateTask` shapes

### Why `createTask` doesn't take `userId`

Identity comes from the **server-verified session context**, not from client input. Accepting a client-provided `userId` would let any authenticated user create resources on other accounts (IDOR vulnerability - OWASP API Top 10).

---

## What's deferred to later phases

Intentionally **not** in Phase 1:

- `deadline`, `repeatable`, `priority` (Phase 3)
- `subtasks` and AI breakdown fields (Phase 2)
- `skipReason`, `skipHistory` (Phase 3)
- `streak`, `completedCount` for dopamine rewards (Phase 4)
- `focusSession`, `distractionLog` types (Phase 3)

YAGNI applies.
