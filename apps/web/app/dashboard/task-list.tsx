"use client"

import { useState } from "react"
import { useQuery, useMutation } from "@apollo/client/react"
import {
  GET_TASKS,
  CREATE_TASK,
  UPDATE_TASK,
  DELETE_TASK,
  BREAK_DOWN_TASK,
} from "@/lib/queries"

export default function TaskList() {
  const [newTaskTitle, setNewTaskTitle] = useState("")

  const { data, loading, error } = useQuery(GET_TASKS)

  const [createTask] = useMutation(CREATE_TASK, {
    refetchQueries: [GET_TASKS],
  })

  const [updateTask] = useMutation(UPDATE_TASK)

  const [deleteTask] = useMutation(DELETE_TASK, {
    refetchQueries: [GET_TASKS],
  })

  const [breakDownTask, { loading: breakingDown }] =
    useMutation(BREAK_DOWN_TASK)

  const handleCreate = async (e: React.SubmitEvent) => {
    e.preventDefault()
    if (!newTaskTitle.trim()) return

    await createTask({
      variables: {
        input: { title: newTaskTitle },
      },
    })
    setNewTaskTitle("")
  }

  const handleToggle = async (id: string, completed: boolean) => {
    await updateTask({
      variables: {
        id,
        input: { completed: !completed },
      },
    })
  }

  const handleDelete = async (id: string) => {
    await deleteTask({ variables: { id } })
  }

  const handleBreakdown = async (taskId: string) => {
    try {
      const res = await breakDownTask({ variables: { taskId } })
      console.log("Break down result:", res.data?.breakDownTask)
    } catch (err) {
      console.error("Error breakdown failed:", err)
    }
  }

  if (loading) return <p className='text-gray-500'>Loading...</p>
  if (error) return <p className='text-red-500'>Error: {error.message}</p>

  const tasks = data?.tasks ?? []

  return (
    <div className='space-y-6'>
      <form onSubmit={handleCreate} className='flex gap-2'>
        <input
          type='text'
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder='What needs to be done?'
          className='flex-1 px-4 py-2 border rounded-lg'
        />
        <button
          type='submit'
          className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
        >
          Add
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className='text-center text-gray-500 py-8'>
          No tasks yet. Add one above.
        </p>
      ) : (
        <ul className='space-y-2'>
          {tasks.map((task) => (
            <li key={task.id} className='border rounded-lg p-3'>
              {/* task row */}
              <div className='flex items-center gap-3'>
                <input
                  type='checkbox'
                  checked={task.completed}
                  onChange={() => handleToggle(task.id, task.completed)}
                  className='w-5 h-5'
                />
                <span
                  className={`flex-1 ${task.completed ? "line-through text-gray-400" : ""}`}
                >
                  {task.title}
                </span>
                {/* break down button */}
                <button
                  onClick={() => handleBreakdown(task.id)}
                  disabled={breakingDown}
                  className='text-blue-500 hover:text-blue-400 disabled:opacity-50'
                >
                  {breakingDown ? "..." : "Break down"}
                </button>
                <button
                  onClick={() => handleDelete(task.id)}
                  className='text-red-500 hover:text-red-700'
                >
                  Delete
                </button>
              </div>

              {/*  new: children (subtasks), indented under the parent */}
              {task.children.length > 0 && (
                <ul className='mt-2 ml-8 space-y-1 border-l pl-4'>
                  {task.children.map((child) => (
                    <li key={child.id} className='flex items-center gap-2'>
                      <input
                        type='checkbox'
                        checked={child.completed}
                        onChange={() => handleToggle(child.id, child.completed)}
                        className='w-4 h-4'
                      />
                      <span
                        className={`text-sm ${child.completed ? "line-through text-gray-500" : "text-gray-300"}`}
                      >
                        {child.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
