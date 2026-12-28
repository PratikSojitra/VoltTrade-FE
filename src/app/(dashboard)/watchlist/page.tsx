"use client"

import React from "react"
import useSWR from "swr"
import { Search } from "lucide-react"
import { WatchlistTable } from "@/components/watchlist/watchlist-table"
import { cardClass } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { formatDay } from "@/lib/format"
import type { Stock } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function WatchlistPage() {
  const { data, error, mutate } = useSWR<Stock[]>("/stocks")
  const [chosenTab, setTab] = React.useState<"mine" | "all" | null>(null)
  const [search, setSearch] = React.useState("")
  const mine = data?.filter((s) => s.isWatched) ?? []
  const tab = chosenTab ?? (data && mine.length === 0 ? "all" : "mine")
  const text = search.trim().toLowerCase()
  const shown = (tab === "mine" ? mine : (data ?? [])).filter((s) => `${s.symbol} ${s.name}`.toLowerCase().includes(text))

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader title="Watchlist" subtitle={data?.[0] ? `Closing prices of ${formatDay(data[0].day)}.` : "Closing prices of the Nifty 50 stocks."} />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#171717] p-2 rounded-xl border border-[#262626]">
        <div className="flex items-center gap-1">
          {([["mine", `My list (${mine.length})`], ["all", "Nifty 50"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} className={cn("px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all", tab === id ? "bg-blue-600/10 text-blue-500" : "text-[#737373] hover:text-[#a3a3a3] hover:bg-[#262626]")}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative group w-full md:w-80">
          <Search aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-blue-500 transition-colors" />
          <input
            type="search" aria-label="Filter stocks" placeholder="Filter by symbol or name" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
          />
        </div>
      </div>
      {shown.length ? (
        <WatchlistTable stocks={shown} />
      ) : (
        <div className={cardClass}>
          {error && !data ? (
            <StateMessage kind="error" title="Could not load the stocks" detail={messageOf(error)} onRetry={() => mutate()} />
          ) : !data ? (
            <StateMessage kind="loading" title="Loading" />
          ) : text ? (
            <StateMessage kind="empty" title={`Nothing matches "${search.trim()}"`} />
          ) : tab === "mine" ? (
            <StateMessage kind="empty" title="Your list is empty" detail="Open the Nifty 50 tab and press the star beside a stock." />
          ) : (
            <StateMessage kind="empty" title="No prices yet" detail="Connect Angel One on the dashboard to download them." />
          )}
        </div>
      )}
    </div>
  )
}
