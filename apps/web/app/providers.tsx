"use client"
import { SessionProvider } from "next-auth/react"
import { ReactNode } from "react"
import { ApolloWrapper } from "@/lib/apollo-client"

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ApolloWrapper>{children}</ApolloWrapper>
    </SessionProvider>
  )
}
