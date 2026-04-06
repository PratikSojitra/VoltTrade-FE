"use client"

import React from "react"
import { Search, Plus, ListFilter, Trash2, PieChart, Activity } from "lucide-react"
import { WatchlistTable } from "@/components/watchlist/watchlist-table"
import { cn } from "@/lib/utils"

const watchlists = [
  { id: 1, name: "Watchlist 1" },
  { id: 2, name: "Watchlist 2" },
  { id: 3, name: "Nifty 50" },
  { id: 4, name: "Banking" },
  { id: 5, name: "IT" },
]

export default function WatchlistPage() {
  const [activeWatchlist, setActiveWatchlist] = React.useState(1)

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Watchlist
            <span className="text-xs font-bold px-2 py-0.5 bg-blue-600/10 text-blue-500 rounded border border-blue-500/20">REAL-TIME</span>
          </h1>
          <p className="text-[#a3a3a3] font-medium text-sm mt-1">Manage and track your favorite symbols across multiple watchlists.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171717] border border-[#262626] text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-all">
            <ListFilter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20">
            <Plus className="w-4 h-4" />
            Add Symbol
          </button>
        </div>
      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-[#171717] p-2 rounded-xl border border-[#262626]">
        <div className="flex items-center overflow-x-auto no-scrollbar gap-1">
          {watchlists.map((wl) => (
            <button
              key={wl.id}
              onClick={() => setActiveWatchlist(wl.id)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all",
                activeWatchlist === wl.id 
                  ? "bg-blue-600/10 text-blue-500 border border-blue-500/20 shadow-sm shadow-blue-900/5" 
                  : "text-[#737373] hover:text-[#a3a3a3] hover:bg-[#262626]"
              )}
            >
              {wl.name}
            </button>
          ))}
          <button className="p-2 ml-1 text-[#525252] hover:text-white transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="relative group w-full xl:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search & Add symbols..." 
            className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
          />
        </div>
      </div>

      {/* Main Watchlist Table */}
      <WatchlistTable />

      {/* Market Statistics Cards (Bottom) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-4">
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-orange-600/10 text-orange-500 border border-orange-500/20">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest">Market Status</p>
            <p className="text-sm font-bold text-white uppercase tracking-tight">Open (Equity)</p>
          </div>
        </div>
        
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-600/10 text-blue-500 border border-blue-500/20">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest">Global Indices</p>
            <p className="text-sm font-bold text-white uppercase tracking-tight">Mixed Sentiment</p>
          </div>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4 md:col-span-2 xl:col-span-1">
          <div className="p-3 rounded-xl bg-rose-600/10 text-rose-500 border border-rose-500/20">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest">Clear List</p>
            <p className="text-sm font-bold text-white uppercase tracking-tight">Remove All Symbols</p>
          </div>
        </div>
      </div>
    </div>
  )
}
