import React from "react"
import { cn } from "@/lib/utils"
import { ArrowUpRight, ArrowDownRight } from "lucide-react"

interface StatCardProps {
  title: string
  value: string
  change: string
  isPositive: boolean
  subtitle?: string
  icon?: React.ReactNode
}

export function StatCard({ title, value, change, isPositive, subtitle, icon }: StatCardProps) {
  return (
    <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 hover:border-blue-500/50 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 rounded-lg bg-[#262626] text-[#a3a3a3] group-hover:text-blue-500 transition-colors">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          isPositive ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
        )}>
          {isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {change}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-medium text-[#737373] mb-1">{title}</h3>
        <p className="text-2xl font-bold text-white tracking-tight">{value}</p>
        {subtitle && <p className="text-[10px] text-[#525252] mt-2 uppercase tracking-wide font-semibold">{subtitle}</p>}
      </div>
    </div>
  )
}
