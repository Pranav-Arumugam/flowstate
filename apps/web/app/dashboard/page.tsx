import { auth } from "@/auth"
import { redirect } from "next/navigation"
import TaskList from "./task-list"
import SignOutButton from "./sign-out-button"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/")
  }

  return (
    <main className='min-h-screen p-8 max-w-2xl mx-auto'>
      <header className='flex justify-between items-center mb-8'>
        <h1 className='text-3xl font-bold'>FlowState</h1>
        <div className='flex items-center gap-4'>
          <p className='text-sm text-gray-600'>{session.user?.name}</p>
          <SignOutButton />
        </div>
      </header>
      <TaskList />
    </main>
  )
}
