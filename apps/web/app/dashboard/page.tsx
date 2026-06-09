import { auth } from "@/auth"
import { redirect } from "next/navigation"
import ApiTest from "./api-test"

export default async function DashboardPage() {
  const session = await auth()

  if (!session) {
    redirect("/")
  }

  return (
    <main className='flex min-h-screen flex-col items-center justify-center gap-4 p-8'>
      <h1 className='text-3xl font-bold'>FlowState Dashboard</h1>
      <p className='text-gray-600'>
        Welcome back, {session.user?.name ?? "friend"}
      </p>
      <p className='text-sm text-gray-500'>
        This is where your tasks will live.
      </p>
      <ApiTest />
    </main>
  )
}
