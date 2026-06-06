"use client"
import { useSession, signIn, signOut } from "next-auth/react"
import Link from "next/link"

export default function Home() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return (
      <main className='flex mi-h-screen items-center justify-center'>
        <p> Loading...</p>
      </main>
    )
  }

  if (session) {
    return (
      <main className='flex min-h-screen flex-col items-center justify-center gap-4'>
        <h1> Welcome , {session.user?.name}</h1>
        <p className='text-sm text-gray-600'>{session.user?.email}</p>
        <Link
          href='/dashboard'
          className='rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700'
        >
          Go to Dashboard
        </Link>
        <button
          onClick={() => signOut()}
          className='rounded bg-gray-800 px-4 py-2 text-white hover:bg-gray-700'
        >
          Sign out
        </button>
      </main>
    )
  }
  return (
    <main className='flex min-h-screen flex-col justify-center items-center gap-4'>
      <h1 className='text-2xl'>FlowState</h1>
      <p className='text-gray-600'>Sign in to manage your tasks</p>
      <button
        onClick={() => signIn("google")}
        className='rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700'
      >
        Sign in with Google
      </button>
    </main>
  )
}
