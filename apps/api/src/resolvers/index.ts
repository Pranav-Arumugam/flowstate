import { DateTimeResolver } from "graphql-scalars"
import type { Context } from "../context/index.js"
import { GraphQLError } from "graphql"
import type { User } from "../../../../generated/prisma/models.js"
// Top-Level query

type CreateTaskInput = {
  title: string
  description: string
}

type UpdateTaskInput = {
  title: string
  description: string
  completed: boolean
}

// currentUser: async (_parent: unknown, args: unknown, context: Context) => {
//   if (!context.user) {
//     throw new GraphQLError("Not authenticated", {
//       extensions: {
//         code: "UNAUTHENTICATED",
//       },
//     })
//   }
// }

export const resolvers = {
  DateTime: DateTimeResolver,
  Query: {
    currentUser: async (_parent: unknown, _args: unknown, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      const user = await context.prisma.user.findUnique({
        where: { id: context.user.id },
      })

      return user
    },
    tasks: async (_parent: unknown, _args: unknown, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }
      const tasks = await context.prisma.task.findMany({
        where: { userId: context.user.id },
      })

      return tasks
    },
    task: async (_parent: unknown, args: { id: string }, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }
      const task = await context.prisma.task.findFirst({
        where: { id: args.id, userId: context.user.id },
      })
      return task
    },
  },
  Mutation: {
    createTask: async (
      _parent: unknown,
      { input }: { input: CreateTaskInput },
      context: Context,
    ) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }
      const newTask = await context.prisma.task.create({
        data: {
          ...input,
          userId: context.user.id,
        },
      })
      return newTask
    },
    updateTask: async (
      _parent: unknown,
      { id, input }: { id: string; input: UpdateTaskInput },
      context: Context,
    ) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }
      //Ensuring the task belongs to the user before updating

      const existingTask = await context.prisma.task.findFirst({
        where: { id, userId: context.user.id },
      })

      if (!existingTask) {
        throw new GraphQLError("Task not found", {
          extensions: { code: "NOT_FOUND" },
        })
      }

      const updatedTask = await context.prisma.task.update({
        where: { id },
        data: input,
      })
      return updatedTask
    },
    deleteTask: async (
      _parent: unknown,
      { id }: { id: string },
      context: Context,
    ) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      //Ensuring the task belongs to the user before deleting
      const existingTask = await context.prisma.task.findFirst({
        where: { id, userId: context.user.id },
      })

      if (!existingTask) {
        throw new GraphQLError("Task not found", {
          extensions: { code: "NOT_FOUND" },
        })
      }

      const deletedTask = await context.prisma.task.delete({
        where: { id },
      })

      return deletedTask
    },
  },

  // Field-level resolver for User.tasks
  User: {
    tasks: async (parent: User, _args: unknown, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      const tasks = await context.prisma.task.findMany({
        where: { userId: parent.id },
      })

      return tasks
    },
  },
}
