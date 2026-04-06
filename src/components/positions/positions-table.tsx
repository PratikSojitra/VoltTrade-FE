"use client"

import React from "react"
import { MoreVertical, TrendingUp, TrendingDown, Terminal, Timer, ArrowUpRight, ArrowDownRight, Zap } from "lucide-react"
import { cn } from "@/lib/utils"

interface PositionItem {
  symbol: string
  qty: number
  avgPrice: string
  ltp: string
  pnl: string
  pnlPercent: string
  isUp: boolean
  type: "INTRADAY" | "CNC"
}

const mockPositions: PositionItem[] = [
  { symbol: "ZOMATO", qty: 250, avgPrice: "172.45", ltp: "182.45", pnl: "+2,500.00", pnlPercent: "+5.80%", isUp: true, type: "INTRADAY" },
  { symbol: "RELIANCE", qty: 50, avgPrice: "2,910.00", ltp: "2,980.45", pnl: "+3,522.50", pnlPercent: "+2.42%", isUp: true, type: "CNC" },
  { symbol: "BANKNIFTY 47800 CE", qty: 15, avgPrice: "345.00", ltp: "354.20", pnl: "+138.00", pnlPercent: "+2.67%", isUp: true, type: "INTRADAY" },
  { symbol: "NIFTY 22400 PE", qty: 50, avgPrice: "85.20", ltp: "78.45", pnl: "-337.50", pnlPercent: "-7.92%", isUp: false, type: "INTRADAY" },
]

export function PositionsTable() {
  return (
    <div className="w-full bg-[#171717] border border-[#262626] rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] border-b border-[#262626]">
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider">Instrument</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Product</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Qty.</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Avg. Price</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">LTP</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">P&L</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-center">Quick Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#262626]">
          {mockPositions.map((item) => (
            <tr key={item.symbol} className="group hover:bg-[#262626]/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white tracking-widest">{item.symbol}</span>
                  <span className="text-[10px] text-[#737373] font-medium uppercase">NSE</span>
                </div>
              </td>
              <td className="px-6 py-4 text-right">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#262626] text-[#a3a3a3] border border-[#333333] shadow-sm uppercase">{item.type}</span>
              </td>
              <td className="px-6 py-4 text-right">
                <span className="text-sm font-medium text-white">{item.qty}</span>
              </td>
              <td className="px-6 py-4 text-right">
                <span className="text-sm text-[#a3a3a3]">{item.avgPrice}</span>
              </td>
              <td className="px-6 py-4 text-right">
                <span className="text-sm font-medium text-white">{item.ltp}</span>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex flex-col items-end">
                  <span className={cn(
                    "text-sm font-bold transition-all",
                    item.isUp ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {item.pnl}
                  </span>
                  <span className={cn(
                    "text-[10px] font-medium",
                    item.isUp ? "text-emerald-500/70" : "text-rose-500/70"
                  )}>
                    {item.pnlPercent}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center justify-center">
                  <button className="px-3 py-1.5 rounded-lg bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white text-[10px] font-bold uppercase transition-all shadow-md shadow-rose-900/10 opacity-0 group-hover:opacity-100">
                    <Zap className="w-3 h-3 inline-block mr-1 fill-current" />
                    Market Exit
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
