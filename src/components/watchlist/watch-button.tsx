"use client"

import React from "react"
import { Star } from "lucide-react"
import { useSWRConfig } from "swr"
import { api } from "@/lib/api"
import type { Stock } from "@/lib/types"
import { cn } from "@/lib/utils"

/** Adds the stock to your list, or takes it off. */
export function WatchButton({ stock }: { stock: Stock }) {
  const { mutate } = useSWRConfig()
  const [hasFailed, setHasFailed] = React.useState(false)
  const label = `${stock.isWatched ? "Remove" : "Add"} ${stock.symbol} ${stock.isWatched ? "from" : "to"} my list`

  async function toggle() {
    setHasFailed(false)
    try {
      await api(`/watchlist/${encodeURIComponent(stock.symbol)}`, stock.isWatched ? "DELETE" : "PUT")
    } catch {
      setHasFailed(true)
    }
    await mutate("/stocks")
  }

  return (
    <button onClick={toggle} aria-label={label} title={hasFailed ? "That did not work. Try again." : label} className={cn("p-2 rounded-lg hover:bg-[#262626] transition-colors", hasFailed ? "text-rose-500" : stock.isWatched ? "text-blue-500" : "text-[#737373] hover:text-white")}>
      <Star aria-hidden className={cn("w-4 h-4", stock.isWatched && "fill-current")} />
    </button>
  )
}
