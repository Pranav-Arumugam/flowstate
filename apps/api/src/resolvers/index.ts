import type { Context } from "../context/index.js"

// ---
// Resolvers map GraphQL fields to functions that fetch/compute their values.
//
// YOUR JOB: Replace this placeholder with real resolvers for:
//
//   Query:
//     - currentUser: returns context.user (or null if not authenticated)
//     - tasks: returns the logged-in user's tasks
//     - task(id): returns one task by ID (must belong to current user)
//
//   Mutation:
//     - createTask(input): creates a task for the current user
//     - updateTask(id, input): updates a task (must belong to current user)
//     - deleteTask(id): deletes a task (must belong to current user)
//
//   User: (field-level resolver)
//     - tasks: returns this user's tasks (called when User.tasks is requested)
//
// Each resolver receives 4 arguments:
//   (parent, args, context, info)
//
//   parent  → the object that contains this field (the resolver one level up)
//   args    → the arguments passed to this field (e.g. { id, input })
//   context → the shared object set up in createContext (has prisma + user)
//   info    → metadata about the query (rarely used, ignore for now)
//
// Use `context.prisma` to query the database.
// Use `context.user` to check who's logged in (null if not authenticated).
//
// Don't forget to throw errors for unauthenticated requests on protected fields.
// Use Apollo's GraphQLError for clean error responses.
// ---

export const resolvers = {
  Query: {
    _placeholder: () => "Replace this with real resolvers.",
  },
}
