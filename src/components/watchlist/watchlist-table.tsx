"use client"

import React from "react"
import { MoreVertical, TrendingUp, TrendingDown, Trash2, PieChart, Zap, ListTree } from "lucide-react"
import { cn } from "@/lib/utils"

interface WatchlistItem {
  symbol: string
  exchange: string
  ltp: string
  change: string
  changePercent: string
  isUp: boolean
  high: string
  low: string
}

const mockWatchlist: WatchlistItem[] = [
  { symbol: "RELIANCE", exchange: "NSE", ltp: "2,980.45", change: "+68.40", changePercent: "+2.35%", isUp: true, high: "3,010.00", low: "2,910.00" },
  { symbol: "TCS", exchange: "NSE", ltp: "3,845.20", change: "-32.15", changePercent: "-0.83%", isUp: false, high: "3,890.00", low: "3,820.00" },
  { symbol: "ZOMATO", exchange: "NSE", ltp: "182.45", change: "+12.10", changePercent: "+7.10%", isUp: true, high: "185.00", low: "170.00" },
  { symbol: "NIFTY 50", exchange: "INDEX", ltp: "22,453.30", change: "+45.10", changePercent: "+0.20%", isUp: true, high: "22,520.00", low: "22,380.00" },
  { symbol: "BANK NIFTY", exchange: "INDEX", ltp: "47,580.45", change: "-120.30", changePercent: "-0.25%", isUp: false, high: "47,800.00", low: "47,400.00" },
  { symbol: "ADANIENT", exchange: "NSE", ltp: "3,240.00", change: "+110.00", changePercent: "+3.51%", isUp: true, high: "3,280.00", low: "3,110.00" },
  { symbol: "INFY", exchange: "NSE", ltp: "1,520.40", change: "+7.60", changePercent: "+0.50%", isUp: true, high: "1,535.00", low: "1,505.00" },
]

export function WatchlistTable() {
  return (
    <div className="w-full bg-[#171717] border border-[#262626] rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] border-b border-[#262626]">
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider">Instrument</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">LTP</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Change</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#262626]">
          {mockWatchlist.map((item) => (
            <tr key={item.symbol} className="group hover:bg-[#262626]/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white tracking-widest">{item.symbol}</span>
                  <span className="text-[10px] text-[#737373] font-medium uppercase">{item.exchange}</span>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <span className={cn(
                  "text-sm font-bold transition-colors",
                  item.isUp ? "text-emerald-500" : "text-rose-500"
                )}>
                  {item.ltp}
                </span>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex flex-col items-end">
                  <span className={cn(
                    "text-sm font-medium",
                    item.isUp ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {item.changePercent}
                  </span>
                  <span className="text-[10px] text-[#737373]">{item.change}</span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 rounded-md bg-blue-600/10 text-blue-500 hover:bg-blue-600 hover:text-white transition-all shadow-lg shadow-blue-900/10" title="Quick Buy">
                    <Zap className="w-4 h-4 fill-current" />
                  </button>
                  <button className="p-1.5 rounded-md bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all" title="Quick Sell">
                    <TrendingDown className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 rounded-md bg-zinc-800 text-[#a3a3a3] hover:text-white hover:bg-zinc-700 transition-all" title="View Chart">
                    <PieChart className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 rounded-md text-[#737373] hover:text-rose-500 transition-all" title="Remove">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {mockWatchlist.length === 0 && (
        <div className="py-20 flex flex-col items-center justify-center text-[#737373]">
          <ListTree className="w-12 h-12 mb-4 opacity-20" />
          <p className="text-sm font-medium">Your watchlist is empty</p>
          <p className="text-xs mt-1 italic">Search for symbols to add them here</p>
        </div>
      )}
    </div>
  )
}
