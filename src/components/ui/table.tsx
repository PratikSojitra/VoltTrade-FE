import React from "react"
import { cn } from "@/lib/utils"

/** The table look shared by every list in the app. */
export const th = "px-3 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider whitespace-nowrap"
export const td = "px-3 py-3 text-sm text-white align-top"
export const num = `${td} text-right tabular-nums whitespace-nowrap`

export function TableCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-[#171717] border border-[#262626] rounded-xl overflow-x-auto custom-scrollbar", className)}>
      <table className="w-full text-left border-collapse">{children}</table>
    </div>
  )
}
export const headRow = "border-b border-[#262626]"
export const bodyRow = "border-b border-[#262626] last:border-0 hover:bg-[#262626]/40 transition-colors"
export const linkClass = "font-bold text-white hover:text-blue-500 transition-colors"
