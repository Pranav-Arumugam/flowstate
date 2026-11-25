"use client"

import { useEffect, useState } from "react"
import { useMutation } from "@apollo/client/react"
import { BREAK_DOWN_TASK, CREATE_SUBTASKS, GET_TASKS } from "@/lib/queries"

type Suggestion = { id: number; title: string; checked: boolean }

export default function ReviewPanel({
  taskId,
  taskTitle,
  onClose,
}: {
  taskId: string
  taskTitle: string
  onClose: () => void
}) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])

  const [breakDownTask, { loading: breaking, error: breakError }] =
    useMutation(BREAK_DOWN_TASK)

  const [createSubTasks, { loading: saving }] = useMutation(CREATE_SUBTASKS, {
    refetchQueries: [GET_TASKS], // refetch so new children render
  })

  // call breakDownTask once when the panel opens transform result --> local state
  useEffect(() => {
    breakDownTask({ variables: { taskId } })
      .then((res) => {
        const raw = res.data?.breakDownTask ?? []
        setSuggestions(
          raw.map((s, i) => ({ id: i, title: s.title, checked: true })),
        )
      })
      .catch(() => {}) // error surfaces via breakError below
  }, [taskId, breakDownTask])

  const toggle = (id: number) =>
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, checked: !s.checked } : s)),
    )

  const editTitle = (id: number, title: string) =>
    setSuggestions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title } : s)),
    )

  const selected = suggestions.filter((s) => s.checked)

  const handleConfirm = async () => {
    const titles = selected.map((s) => s.title.trim()).filter(Boolean)
    if (titles.length === 0) return
    await createSubTasks({ variables: { parentId: taskId, titles } })
    onClose()
  }

  return (
    <div
      className='fixed inset-0 bg-black/60 flex items-center justify-center z-50'
      onClick={onClose}
    >
      <div
        className='bg-neutral-900 border border-neutral-700 rounded-xl w-full max-w-lg'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='p-5 border-b border-neutral-800'>
          <p className='text-blue-400 text-sm'>Suggested breakdown</p>
          <h2 className='text-lg font-medium'>{taskTitle}</h2>
          <p className='text-sm text-gray-400'>
            Pick the steps to add. Edit any before saving.
          </p>
        </div>

        {breaking && <p className='p-5 text-gray-400'>Breaking this down…</p>}
        {breakError && (
          <p className='p-5 text-red-400'>{errorMessage(breakError)}</p>
        )}

        {!breaking && !breakError && (
          <ul className='divide-y divide-neutral-800'>
            {suggestions.map((s) => (
              <li key={s.id} className='flex items-center gap-3 px-5 py-3'>
                <input
                  type='checkbox'
                  checked={s.checked}
                  onChange={() => toggle(s.id)}
                  className='w-5 h-5'
                />
                <input
                  value={s.title}
                  onChange={(e) => editTitle(s.id, e.target.value)}
                  className={`flex-1 bg-transparent text-sm outline-none ${s.checked ? "" : "line-through text-gray-500"}`}
                />
              </li>
            ))}
          </ul>
        )}

        <div className='flex items-center justify-between p-4 border-t border-neutral-800'>
          <span className='text-sm text-gray-400'>
            {selected.length} selected
          </span>
          <div className='flex gap-2'>
            <button
              onClick={onClose}
              className='px-4 py-2 border border-neutral-700 rounded-lg'
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={saving || selected.length === 0}
              className='px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50'
            >
              {saving
                ? "Adding…"
                : `Add ${selected.length} subtask${selected.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function errorMessage(error: any): string {
  const code = error?.graphQLErrors?.[0]?.extensions?.code
  if (code === "AI_RATE_LIMITED")
    return "Too many requests — wait a moment and try again."
  if (code === "AI_UNAVAILABLE")
    return "Breakdown service is unavailable right now."
  return "Couldn't generate a breakdown. Try again."
}
