"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import { cardClass } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { linkClass } from "@/components/ui/table"
import { messageOf } from "@/lib/api"
import { chartLink, formatDay, formatPattern, formatRupees, formatSigned, toneOf } from "@/lib/format"
import type { DaySummary } from "@/lib/types"

const SHOWN = 8
const reasons = { STOP: "stop hit", TARGET: "target reached", TIMEOUT: "time limit", MANUAL: "closed by you" }

/** Everything worth knowing about the last day, in one place. */
export function EveningSummary({ isConnected }: { isConnected: boolean }) {
  const { data, error, mutate } = useSWR<DaySummary | null>("/summary", { refreshInterval: 30_000 })
  if (error && !data) return <div className={cardClass}><StateMessage kind="error" title="Could not load the summary" detail={messageOf(error)} onRetry={() => mutate()} /></div>
  if (!data) return null
  const title = `Summary of ${formatDay(data.day)}`

  return (
    <section aria-label={title} className={`${cardClass} space-y-4`}>
      <h2 className="text-lg font-bold text-white">{title}</h2>
      {data.isBehind && !isConnected && (
        <p className="text-sm text-amber-400">Newer prices may be missing. Connect Angel One below after 6 PM. On a market holiday there are none.</p>
      )}
      {data.stopped.length > 0 && (
        <ul className="space-y-1 text-sm text-amber-400">
          {data.stopped.map((b) => <li key={b.id}><Link href={`/bot?account=${b.id}`} className={linkClass}>{b.name}</Link> is waiting: {b.note}</li>)}
        </ul>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <List title="New patterns" empty="None on this day." rows={data.patterns.map((p) => ({
          key: p.id,
          content: <><Link href={chartLink(p.symbol, p.id)} className={linkClass}>{p.symbol}</Link> {formatPattern(p.pattern)}</>,
        }))} />
        <List title="Trades opened" empty="None on this day." rows={data.opened.map((t, i) => ({
          key: `${i}`,
          content: <><span className="font-bold text-white">{t.symbol}</span> {t.who}</>,
        }))} />
        <List title="Trades closed" empty="None on this day." rows={data.closed.map((t, i) => ({
          key: `${i}`,
          content: <>
            <span className="font-bold text-white">{t.symbol}</span> {t.who}, {reasons[t.reason]}
            <span className={`block tabular-nums ${toneOf(t.pnl)}`}>{formatRupees(t.pnl)} ({formatSigned(t.r, 2)}R)</span>
          </>,
        }))} />
      </div>
    </section>
  )
}

function List({ title, empty, rows }: { title: string; empty: string; rows: { key: string; content: React.ReactNode }[] }) {
  return (
    <div>
      <h3 className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-2">{title}{rows.length > 0 && ` (${rows.length})`}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-[#a3a3a3]">{empty}</p>
      ) : (
        <ul className="space-y-1.5 text-sm text-[#a3a3a3]">
          {rows.slice(0, SHOWN).map((row) => <li key={row.key}>{row.content}</li>)}
          {rows.length > SHOWN && <li>and {rows.length - SHOWN} more</li>}
        </ul>
      )}
    </div>
  )
}
