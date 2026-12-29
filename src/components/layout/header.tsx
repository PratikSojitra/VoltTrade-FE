"use client"

import React from "react"
import { useRouter } from "next/navigation"
import useSWR, { useSWRConfig } from "swr"
import { LogOut } from "lucide-react"
import { FormMessage } from "@/components/ui/form"
import { api, ApiError } from "@/lib/api"
import { formatDay } from "@/lib/format"
import type { Status } from "@/lib/types"
import { StockSearch } from "./stock-search"

export function Header() {
  const router = useRouter()
  const { mutate } = useSWRConfig()
  const { data } = useSWR<Status>("/status", { refreshInterval: 5000 })

  const [hasFailed, setHasFailed] = React.useState(false)

  async function logOut() {
    setHasFailed(false)
    try {
      await api("/auth/logout", "POST")
    } catch (error) {
      const isLoggedOut = error instanceof ApiError && error.status === 401
      if (!isLoggedOut) return setHasFailed(true) // the session is still open, so do not pretend
    }
    await mutate(() => true, undefined, { revalidate: false }) // forget everything on screen
    router.replace("/login")
  }

  return (
    <header className="h-16 shrink-0 border-b border-[#262626] bg-[#0a0a0a] flex items-center justify-between px-6">
      <p className="text-sm text-[#a3a3a3]" aria-live="polite">
        {data?.progress ?? (data?.pricesThrough ? `Prices through ${formatDay(data.pricesThrough)}` : "")}
      </p>
      <div className="flex items-center gap-4">
      {hasFailed && <FormMessage kind="error">Could not log out. Try again.</FormMessage>}
      <StockSearch />
      <button onClick={logOut} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-[#171717] transition-colors">
        <LogOut aria-hidden className="w-4 h-4" />
        Log out
      </button>
      </div>
    </header>
  )
}
