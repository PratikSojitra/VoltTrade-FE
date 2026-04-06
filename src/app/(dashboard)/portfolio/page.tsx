"use client"

import React from "react"
import { TrendingUp, TrendingDown, Wallet, PieChart, ShieldCheck } from "lucide-react"
import { PortfolioTable } from "@/components/portfolio/portfolio-table"
import { cn } from "@/lib/utils"

export default function PortfolioPage() {
  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Holdings
            <span className="text-xs font-bold px-2 py-0.5 bg-emerald-600/10 text-emerald-500 rounded border border-emerald-500/20">LIVE</span>
          </h1>
          <p className="text-[#a3a3a3] font-medium text-sm mt-1">Track your long-term and swing investments.</p>
        </div>
      </div>

      {/* Portfolio Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-blue-600 shadow-lg shadow-blue-900/10 transition-all hover:bg-[#1a1a1a]">
          <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Total Value</p>
          <p className="text-2xl font-bold text-white tracking-tight">₹12,45,680.00</p>
          <p className="text-[10px] font-medium text-[#525252] mt-1 italic">Invested: ₹11,20,450.00</p>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-emerald-500 shadow-lg shadow-emerald-900/10 transition-all hover:bg-[#1a1a1a]">
          <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Current P&L</p>
          <p className="text-2xl font-bold text-emerald-500 tracking-tight">+₹1,25,230.00</p>
          <div className="flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3 text-emerald-500" />
            <p className="text-[10px] font-bold text-emerald-500 uppercase">+11.17% Total Returns</p>
          </div>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4 transition-all hover:bg-[#1a1a1a]">
          <div className="p-3 rounded-xl bg-orange-600/10 text-orange-500 border border-orange-500/20 shadow-md shadow-orange-950/20">
            <PieChart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest leading-none mb-1">Asset Allocation</p>
            <p className="text-sm font-bold text-white tracking-tight">Equity Dominant</p>
          </div>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 flex items-center gap-4 transition-all hover:bg-[#1a1a1a]">
          <div className="p-3 rounded-xl bg-indigo-600/10 text-indigo-500 border border-indigo-500/20 shadow-md shadow-indigo-950/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest leading-none mb-1">Risk Rating</p>
            <p className="text-sm font-bold text-white tracking-tight">Moderate (Level 3)</p>
          </div>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Your Holdings (5)</h2>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 rounded-lg bg-[#262626] text-[10px] font-bold text-white uppercase hover:bg-[#333333] transition-colors">Sort by P&L</button>
            <button className="px-3 py-1.5 rounded-lg bg-[#262626] text-[10px] font-bold text-white uppercase hover:bg-[#333333] transition-colors">Export .CSV</button>
          </div>
        </div>
        <PortfolioTable />
      </div>

      {/* Small Portfolio Summary Tips */}
      <div className="p-6 bg-gradient-to-br from-[#1E1B4B]/30 to-[#0F172A]/30 border border-blue-900/30 rounded-2xl">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-600/20 rounded-lg text-blue-500 shadow-inner">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-white">Top Gainer in Portfolio</h4>
            <p className="text-xs text-[#a3a3a3]">Your position in **ZOMATO** is up by **25.8%**. Consider setting a trail stoploss or partial profit booking.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
