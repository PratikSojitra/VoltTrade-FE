"use client"

import React from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Search } from "lucide-react"
import { chartLink } from "@/lib/format"
import type { Stock } from "@/lib/types"

/** Type a symbol or a company name, press Enter, and its chart opens. */
export function StockSearch() {
  const router = useRouter()
  const { data } = useSWR<Stock[]>("/stocks", { refreshInterval: 60_000 })
  const [text, setText] = React.useState("")
  const [isMissing, setIsMissing] = React.useState(false)

  function open(value: string): boolean {
    const wanted = value.trim().toLowerCase()
    if (!wanted || !data) return false
    const match =
      data.find((s) => s.symbol.toLowerCase() === wanted) ??
      data.find((s) => s.symbol.toLowerCase().startsWith(wanted)) ??
      data.find((s) => s.name.toLowerCase().startsWith(wanted)) ??
      data.find((s) => s.name.toLowerCase().includes(wanted))
    if (!match) return false
    router.push(chartLink(match.symbol))
    setText("")
    return true
  }

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); setIsMissing(!open(text)) }} className="relative group hidden sm:block">
      <Search aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-blue-500 transition-colors" />
      <input
        type="search" list="stock-list" aria-label="Open a stock chart" placeholder="Open a stock chart" value={text} aria-invalid={isMissing}
        onChange={(e) => { setText(e.target.value); setIsMissing(false) }}
        className="bg-[#171717] border border-[#262626] rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder-[#737373] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 w-64 transition-all aria-invalid:border-rose-500"
      />
      <datalist id="stock-list">{data?.map((s) => <option key={s.symbol} value={s.symbol}>{s.name}</option>)}</datalist>
      {isMissing && <p role="alert" className="absolute top-full mt-1 left-4 text-xs text-rose-500">No Nifty 50 stock matches.</p>}
    </form>
  )
}
