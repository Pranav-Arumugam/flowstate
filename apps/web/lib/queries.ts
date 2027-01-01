import { gql, TypedDocumentNode } from "@apollo/client"

type SubTask = {
  id: string
  title: string
  completed: boolean
}

type Task = {
  id: string
  title: string
  description: string | null
  completed: boolean
  createdAt: string
  children: SubTask[]
}

type GetTasksData = {
  tasks: Task[]
}

type GetTasksVariables = Record<string, never>

export const GET_TASKS: TypedDocumentNode<GetTasksData, GetTasksVariables> =
  gql`
    query GetTasks {
      tasks {
        id
        title
        description
        completed
        createdAt
        children {
          id
          title
          completed
        }
      }
    }
  `

//  ================ Create tasks ================

type CreateTaskInput = {
  createTask: Task
}

type CreateTaskVariables = {
  input: {
    title: string
    description?: string
  }
}

export const CREATE_TASK: TypedDocumentNode<
  CreateTaskInput,
  CreateTaskVariables
> = gql`
  mutation CreateTask($input: CreateTaskInput!) {
    createTask(input: $input) {
      id
      title
      description
      completed
      createdAt
    }
  }
`
// =============== Create subtasks ===============

type CreateSubTaskInput = {
  createSubTasks: SubTask[]
}

type CreateSubTaskVariables = {
  parentId: string
  titles: string[]
}

export const CREATE_SUBTASKS: TypedDocumentNode<
  CreateSubTaskInput,
  CreateSubTaskVariables
> = gql`
  mutation CreateSubTasks($parentId: ID!, $titles: [String!]!) {
    createSubTasks(parentId: $parentId, titles: $titles) {
      id
      title
      completed
    }
  }
`

// ================ Update tasks ================

type UpdateTaskInput = {
  updateTask: Task
}

type UdpateTaskVariables = {
  id: string
  input: {
    title?: string
    description?: string
    completed?: boolean
  }
}

export const UPDATE_TASK: TypedDocumentNode<
  UpdateTaskInput,
  UdpateTaskVariables
> = gql`
  mutation UpdateTask($id: ID!, $input: UpdateTaskInput!) {
    updateTask(id: $id, input: $input) {
      id
      title
      completed
    }
  }
`

// =============== Break down task (AI suggestions) ===============

type BreakDownTaskInput = {
  breakDownTask: { title: string }[]
}

type BreakDownTaskVariables = {
  taskId: string
}

export const BREAK_DOWN_TASK: TypedDocumentNode<
  BreakDownTaskInput,
  BreakDownTaskVariables
> = gql`
  mutation BreakDownTask($taskId: ID!) {
    breakDownTask(taskId: $taskId) {
      title
    }
  }
`

// ================ Delete tasks ================

type DeleteTaskInput = {
  deleteTask: {
    id: string
  }
}

type DeleteTaskVariables = {
  id: string
}

export const DELETE_TASK: TypedDocumentNode<
  DeleteTaskInput,
  DeleteTaskVariables
> = gql`
  mutation DeleteTask($id: ID!) {
    deleteTask(id: $id) {
      id
    }
  }
`
