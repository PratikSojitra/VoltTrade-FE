"use client"

import React from "react"
import { Search, Bell, User, ChevronDown } from "lucide-react"

const marketIndices = [
  { name: "NIFTY 50", value: "22,453.30", change: "+0.45%", isUp: true },
  { name: "SENSEX", value: "73,876.82", change: "+0.38%", isUp: true },
  { name: "BANK NIFTY", value: "47,580.45", change: "-0.12%", isUp: false },
]

export function Header() {
  return (
    <header className="h-16 border-b border-[#262626] bg-[#0a0a0a] flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Market Watch (Live-ish) */}
      <div className="flex items-center gap-8">
        <div className="hidden md:flex items-center gap-6">
          {marketIndices.map((index) => (
            <div key={index.name} className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-medium text-[#737373] uppercase tracking-wider">{index.name}</span>
                <span className={cn(
                  "text-[10px] font-bold",
                  index.isUp ? "text-emerald-500" : "text-rose-500"
                )}>{index.change}</span>
              </div>
              <span className="text-sm font-semibold text-white">{index.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Actions */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative group hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-blue-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search (Ctrl + K)" 
            className="bg-[#171717] border border-[#262626] rounded-full py-2 pl-10 pr-4 text-sm text-white placeholder-[#737373] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 w-64 transition-all"
          />
        </div>

        {/* Notifications */}
        <button className="p-2 text-[#a3a3a3] hover:text-white hover:bg-[#171717] rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border border-[#0a0a0a]"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-[#262626]">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
            <User className="text-white w-5 h-5" />
          </div>
          <div className="hidden lg:flex flex-col">
            <span className="text-sm font-medium text-white leading-none">John Doe</span>
            <span className="text-[10px] text-[#737373]">Premium Trader</span>
          </div>
          <ChevronDown className="w-4 h-4 text-[#737373]" />
        </div>
      </div>
    </header>
  )
}

// Inline helper because it's used in the template and I don't want to import from lib/utils if not needed for small components, but for consistency I will use it.
import { cn } from "@/lib/utils"
