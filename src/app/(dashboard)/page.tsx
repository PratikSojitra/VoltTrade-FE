"use client"

import React from "react"
import { StatCard } from "@/components/dashboard/stat-card"
import { MarketChart } from "@/components/dashboard/market-chart"
import { Wallet, TrendingUp, BarChart3, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

const mockChartData = [
  { time: "2024-01-01", value: 21500 },
  { time: "2024-01-02", value: 21650 },
  { time: "2024-01-03", value: 21580 },
  { time: "2024-01-04", value: 21740 },
  { time: "2024-01-05", value: 21820 },
  { time: "2024-01-06", value: 22100 },
  { time: "2024-01-07", value: 22050 },
  { time: "2024-01-08", value: 22250 },
  { time: "2024-01-09", value: 22453 },
]

export default function Home() {
  return (
    <div className="space-y-8 max-w-[1600px] mx-auto">
      {/* Header Info */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-white tracking-tight">Market Dashboard</h1>
        <p className="text-[#a3a3a3] font-medium">Welcome back, John. Here&apos;s your portfolio summary.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Portfolio" 
          value="₹12,45,680.00" 
          change="+4.2%" 
          isPositive={true} 
          subtitle="Equities • F&O"
          icon={<Wallet className="w-5 h-5" />}
        />
        <StatCard 
          title="Daily P&L" 
          value="₹18,245.50" 
          change="+1.8%" 
          isPositive={true} 
          subtitle="Realized • Unrealized"
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <StatCard 
          title="Margin Available" 
          value="₹4,50,000.00" 
          change="-2.1%" 
          isPositive={false} 
          subtitle="Total Limit"
          icon={<BarChart3 className="w-5 h-5" />}
        />
        <StatCard 
          title="Active Positions" 
          value="14" 
          change="+2" 
          isPositive={true} 
          subtitle="Intraday • CNC"
          icon={<Clock className="w-5 h-5" />}
        />
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MarketChart data={mockChartData} />
        </div>
        
        {/* Market Movers Placeholder */}
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5">
          <h3 className="text-sm font-semibold text-white mb-6 uppercase tracking-tight">Top Movers</h3>
          <div className="space-y-4">
            {[
              { symbol: "RELIANCE", price: "2,980.45", change: "+2.4%", isUp: true },
              { symbol: "TCS", price: "3,845.20", change: "-0.8%", isUp: false },
              { symbol: "HDFCBANK", price: "1,450.15", change: "+1.2%", isUp: true },
              { symbol: "INFY", price: "1,520.40", change: "+0.5%", isUp: true },
              { symbol: "ICICIBANK", price: "1,080.30", change: "-1.4%", isUp: false },
            ].map((stock) => (
              <div key={stock.symbol} className="flex items-center justify-between group cursor-pointer hover:bg-[#262626] -mx-2 px-2 py-2 rounded-lg transition-colors">
                <div>
                  <p className="text-sm font-bold text-white tracking-widest">{stock.symbol}</p>
                  <p className="text-[10px] text-[#737373] font-medium">BSE • NSE</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white tracking-tight">{stock.price}</p>
                  <p className={cn("text-[10px] font-bold", stock.isUp ? "text-emerald-500" : "text-rose-500")}>
                    {stock.change}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-3 text-xs font-bold text-[#737373] hover:text-white border border-[#262626] hover:bg-[#262626] rounded-lg transition-all uppercase tracking-widest">
            View All Watchlist
          </button>
        </div>
      </div>
    </div>
  )
}
