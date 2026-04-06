"use client"

import React from "react"
import { MoreVertical, TrendingUp, TrendingDown, ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"

interface PortfolioItem {
  symbol: string
  qty: number
  avgPrice: string
  ltp: string
  currentValue: string
  pnl: string
  pnlPercent: string
  isUp: boolean
}

const mockPortfolio: PortfolioItem[] = [
  { symbol: "RELIANCE", qty: 25, avgPrice: "2,850.00", ltp: "2,980.45", currentValue: "74,511.25", pnl: "+3,261.25", pnlPercent: "+4.58%", isUp: true },
  { symbol: "TCS", qty: 10, avgPrice: "3,910.00", ltp: "3,845.20", currentValue: "38,452.00", pnl: "-648.00", pnlPercent: "-1.66%", isUp: false },
  { symbol: "INFY", qty: 50, avgPrice: "1,480.00", ltp: "1,520.40", currentValue: "76,020.00", pnl: "+2,020.00", pnlPercent: "+2.73%", isUp: true },
  { symbol: "ZOMATO", qty: 500, avgPrice: "145.00", ltp: "182.45", currentValue: "91,225.00", pnl: "+18,725.00", pnlPercent: "+25.83%", isUp: true },
  { symbol: "HDFCBANK", qty: 40, avgPrice: "1,465.00", ltp: "1,450.15", currentValue: "58,006.00", pnl: "-594.00", pnlPercent: "-1.01%", isUp: false },
]

export function PortfolioTable() {
  return (
    <div className="w-full bg-[#171717] border border-[#262626] rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] border-b border-[#262626]">
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider">Instrument</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Qty.</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Avg. Cost</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">LTP</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Cur. Value</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">P&L</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#262626]">
          {mockPortfolio.map((item) => (
            <tr key={item.symbol} className="group hover:bg-[#262626]/50 transition-colors">
              <td className="px-6 py-4">
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-white tracking-widest">{item.symbol}</span>
                  <span className="text-[10px] text-[#737373] font-medium uppercase">NSE</span>
                </div>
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
                <span className="text-sm font-medium text-white">{item.currentValue}</span>
              </td>
              <td className="px-6 py-4 text-right">
                <div className="flex flex-col items-end">
                  <span className={cn(
                    "text-sm font-bold",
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
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
