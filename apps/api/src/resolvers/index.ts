import { DateTimeResolver } from "graphql-scalars"
import type { Context } from "../context/index.js"
import { GraphQLError } from "graphql"
import type { User } from "@prisma/client"
import { getTaskBreakdown } from "../lib/taskBreakdown.js"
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

type Task = {
  id: string
  title: string
  description: string | null
  completed: boolean
  position: number
  createdAt: Date
  updatedAt: Date
  parentId: string | null
}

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
        where: { userId: context.user.id, parentId: null }, // Fetch only top-level tasks (no parent)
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
    createSubTasks: async (
      _parent: unknown,
      { parentId, titles }: { parentId: string; titles: string[] },
      context: Context,
    ) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      // Ownership check for the parent task.

      const parentTask = await context.prisma.task.findFirst({
        where: { id: parentId, userId: context.user.id },
      })

      if (!parentTask) {
        throw new GraphQLError("Task not found", {
          extensions: { code: "NOT_FOUND" },
        })
      }

      const subtasksCount = await context.prisma.task.count({
        where: { parentId: parentTask.id },
      }) /// returns the existing number of subtasks for the parent task

      const subtasks = await context.prisma.$transaction(
        titles.map((title, i) =>
          context.prisma.task.create({
            data: {
              title,
              userId: context.user!.id,
              parentId: parentTask.id,
              position: subtasksCount + i, // Set the position based on the current count of subtasks
            },
          }),
        ),
      )

      return subtasks
    },
    breakDownTask: async (
      _parent: unknown,
      { taskId }: { taskId: string },
      context: Context,
    ) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      const task = await context.prisma.task.findFirst({
        where: { id: taskId, userId: context.user.id },
      })

      if (!task)
        throw new GraphQLError("Task not found", {
          extensions: { code: "NOT_FOUND" },
        })

      const breakdown = await getTaskBreakdown(task.title)

      return breakdown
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

  Task: {
    children: async (task: Task, _args: unknown, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      const subtasks = await context.prisma.task.findMany({
        where: { parentId: task.id },
        orderBy: { position: "asc" }, // Order subtasks by their position
      })

      return subtasks
    },

    parent: async (task: Task, _args: unknown, context: Context) => {
      if (!context.user) {
        throw new GraphQLError("Not authenticated", {
          extensions: {
            code: "UNAUTHENTICATED",
          },
        })
      }

      const parentTask = await context.prisma.task.findUnique({
        where: { id: task.parentId || undefined },
      })

      return parentTask
    },
  },
}
