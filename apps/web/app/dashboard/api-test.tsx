"use client"

import { useEffect, useState } from "react"

export default function ApiTest() {
  const [result, setResult] = useState<string>("Loading...")

  useEffect(() => {
    fetch("http://localhost:4000/", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { currentUser { id email } }`,
      }),
    })
      .then((res) => res.json())
      .then((data) => setResult(JSON.stringify(data, null, 2)))
      .catch((err) => setResult(`Error: ${err.message}`))
  }, [])

  return (
    <div className='w-full max-w-2xl'>
      <h2 className='text-xl font-semibold'>API Response:</h2>
      <pre className='bg-gray-100 p-4 rounded mt-2 text-sm overflow-auto'>
        {result}
      </pre>
    </div>
  )
}
