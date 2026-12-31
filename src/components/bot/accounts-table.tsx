"use client"

import React from "react"
import { Pause, Play, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDay, formatRupees, formatSigned, toneOf } from "@/lib/format"
import type { Account } from "@/lib/types"

const th = "px-3 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider"
const number = "px-3 py-4 text-right text-sm font-medium text-white tabular-nums whitespace-nowrap"
const iconButton = "p-2 rounded-lg text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-colors"

interface AccountsTableProps {
  accounts: Account[]
  selected?: number
  onSelect: (id: number) => void
  onToggle: (account: Account) => void
  onDelete: (account: Account) => void
}

const brainOf = (a: Account): string =>
  a.brain === "AI" ? `${a.provider}: ${a.model}` : a.brain === "TRAINED" ? "Trained model" : a.brain === "EXTERNAL" ? `Chat agent, ${a.isBlind ? "blind" : "open"}` : "Rules only"

export const statusOf = (a: Account): string =>
  !a.isActive ? "Paused" : a.isRunning && a.daysLeft > 0 ? `${a.daysLeft} days to go` : a.note ? "Waiting" : a.daysLeft > 0 ? "Queued" : "Up to date"

export function AccountsTable({ accounts, selected, onSelect, onToggle, onDelete }: AccountsTableProps) {
  return (
    <div className="bg-[#171717] border border-[#262626] rounded-xl overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#262626]">
            <th className={th}>Bot</th>
            <th className={`${th} text-right`}>Value</th>
            <th className={`${th} text-right`}>Worst fall</th>
            <th className={`${th} text-right`}>Trades</th>
            <th className={`${th} text-right`}>Win rate</th>
            <th className={th}>Status</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((a) => (
            <tr key={a.id} className={cn("border-b border-[#262626] last:border-0", a.id === selected ? "bg-blue-600/10" : "hover:bg-[#262626]/40")}>
              <td className="px-3 py-4 min-w-[150px]">
                <button onClick={() => onSelect(a.id)} aria-pressed={a.id === selected} className="text-left text-sm font-bold text-white hover:text-blue-500 transition-colors">{a.name}</button>
                <p className="text-xs text-[#737373] break-words">{brainOf(a)}</p>
              </td>
              <td className={number}>
                {formatRupees(a.value)}
                <span className={cn("block text-xs font-bold", toneOf(a.returnPct))}>{formatSigned(a.returnPct)}%</span>
              </td>
              <td className={number}>{a.worstFallPct.toFixed(1)}%</td>
              <td className={number}>{a.closed.trades}</td>
              <td className={number}>{a.closed.trades ? `${Math.round(100 * a.closed.winRate)}%` : "—"}</td>
              <td className="px-3 py-4">
                <p className="text-sm text-white whitespace-nowrap">{statusOf(a)}</p>
                <p className="text-xs text-[#737373] whitespace-nowrap">Through {formatDay(a.upTo)}</p>
              </td>
              <td className="px-3 py-4">
                <div className="flex justify-end gap-1">
                  <button onClick={() => onToggle(a)} aria-label={`${a.isActive ? "Pause" : "Start"} ${a.name}`} title={a.isActive ? "Pause" : "Start"} className={iconButton}>
                    {a.isActive ? <Pause aria-hidden className="w-4 h-4" /> : <Play aria-hidden className="w-4 h-4" />}
                  </button>
                  <button onClick={() => onDelete(a)} aria-label={`Delete ${a.name}`} title="Delete" className={iconButton}>
                    <Trash2 aria-hidden className="w-4 h-4" />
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
