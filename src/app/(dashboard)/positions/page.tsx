"use client"

import React from "react"
import { TrendingUp, TrendingDown, Terminal, Zap, Timer, AlertCircle } from "lucide-react"
import { PositionsTable } from "@/components/positions/positions-table"
import { cn } from "@/lib/utils"

export default function PositionsPage() {
  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Positions
            <span className="text-xs font-bold px-2 py-0.5 bg-orange-600/10 text-orange-500 rounded border border-orange-500/20">ACTIVE</span>
          </h1>
          <p className="text-[#a3a3a3] font-medium text-sm mt-1">Monitor and manage your live intraday and F&O trades.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-bold hover:bg-rose-700 transition-all shadow-lg shadow-rose-900/20">
            <Zap className="w-4 h-4 fill-current" />
            Exit All
          </button>
        </div>
      </div>

      {/* Position Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-orange-500 shadow-lg shadow-orange-900/10 transition-all hover:bg-[#1a1a1a]">
          <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Unrealized P&L</p>
          <p className="text-2xl font-bold text-emerald-500 tracking-tight">+₹5,823.00</p>
          <p className="text-[10px] font-medium text-emerald-500/70 mt-1 uppercase tracking-wider font-bold">In-Green Today</p>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-blue-600 shadow-lg shadow-blue-900/10 transition-all hover:bg-[#1a1a1a]">
          <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Realized P&L</p>
          <p className="text-2xl font-bold text-white tracking-tight">₹0.00</p>
          <p className="text-[10px] font-medium text-[#525252] mt-1 italic uppercase tracking-wider">No Square-Offs yet</p>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4 transition-all hover:bg-[#1a1a1a]">
          <div className="p-3 rounded-xl bg-orange-600/10 text-orange-500 border border-orange-500/20">
            <Timer className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest leading-none mb-1">Open Orders</p>
            <p className="text-sm font-bold text-white tracking-tight">3 Pending</p>
          </div>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4 transition-all hover:bg-[#1a1a1a]">
          <div className="p-3 rounded-xl bg-indigo-600/10 text-indigo-500 border border-indigo-500/20">
            <Terminal className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest leading-none mb-1">AI Mode</p>
            <p className="text-sm font-bold text-emerald-500 tracking-tight">Vigilant Monitor</p>
          </div>
        </div>
      </div>

      {/* Positions Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Open Positions (4)</h2>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg bg-[#262626] text-[10px] font-bold text-[#a3a3a3] uppercase hover:bg-[#333333] hover:text-white transition-all">Filter: All</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#262626] text-[10px] font-bold text-[#a3a3a3] uppercase hover:bg-[#333333] hover:text-white transition-all">Hide Empty</button>
          </div>
        </div>
        <PositionsTable />
      </div>

      {/* Safety Alert (Bottom) */}
      <div className="p-4 bg-orange-600/10 border border-orange-600/30 rounded-xl flex items-center gap-4">
        <AlertCircle className="w-6 h-6 text-orange-500" />
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-white uppercase tracking-tight">Margin Warning</h4>
          <p className="text-xs text-[#a3a3a3]">You have high exposure in **BANKNIFTY 47800 CE**. Monitor closely for volatility.</p>
        </div>
      </div>
    </div>
  )
}
