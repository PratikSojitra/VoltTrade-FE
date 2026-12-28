"use client"

import React, { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { Plus } from "lucide-react"
import { JournalTable } from "@/components/journal/journal-table"
import { TradeForm } from "@/components/journal/trade-form"
import { ReviewPanel } from "@/components/review/review-panel"
import { cardClass, primaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { bodyRow, headRow, num, TableCard, td, th } from "@/components/ui/table"
import { messageOf } from "@/lib/api"
import { formatDay, formatRupees, formatSigned, toneOf } from "@/lib/format"
import type { Journal, PatternShape, Stock } from "@/lib/types"
import { cn } from "@/lib/utils"

function JournalContent() {
  const router = useRouter()
  const params = useSearchParams()
  const symbol = params.get("symbol") ?? undefined
  const patternId = params.get("pattern")
  const { data, error, mutate } = useSWR<Journal>("/journal")
  const stocks = useSWR<Stock[]>("/stocks")
  const pattern = useSWR<PatternShape>(patternId ? `/patterns/shape?id=${encodeURIComponent(patternId)}` : null)
  const [isAdding, setIsAdding] = React.useState(false)
  const [tab, setTab] = React.useState<"open" | "closed">("open")
  const wantsForm = isAdding || symbol !== undefined
  const isReady = stocks.data !== undefined && (!patternId || pattern.data !== undefined || pattern.error !== undefined)
  const shown = data?.trades.filter((t) => (tab === "open") === (t.exitDay === null)) ?? []
  const openCount = data?.trades.filter((t) => t.exitDay === null).length ?? 0

  function closeForm() {
    setIsAdding(false)
    if (symbol) router.replace("/journal", { scroll: false })
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader
        title="Journal"
        subtitle="Your own paper trades. Fake money only."
        actions={!wantsForm && <button onClick={() => setIsAdding(true)} disabled={!stocks.data?.length} className={primaryButton}><Plus aria-hidden className="w-4 h-4" />Log paper trade</button>}
      />
      {wantsForm && (isReady
        ? <TradeForm key={`${symbol}-${patternId}`} stocks={stocks.data!} symbol={symbol} pattern={pattern.data} onCancel={closeForm} onSaved={() => { closeForm(); setTab("open"); void mutate() }} />
        : <div className={cardClass}><StateMessage kind="loading" title="Loading" /></div>)}

      {error && !data ? (
        <div className={cardClass}><StateMessage kind="error" title="Could not load the journal" detail={messageOf(error)} onRetry={() => mutate()} /></div>
      ) : !data ? (
        <div className={cardClass}><StateMessage kind="loading" title="Loading" /></div>
      ) : (
        <>
          {data.stats.trades > 0 && <Stats stats={data.stats} />}
          <div className="flex gap-1">
            {([["open", `Open (${openCount})`], ["closed", `Closed (${data.stats.trades})`]] as const).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", tab === id ? "bg-blue-600/10 text-blue-500" : "text-[#737373] hover:text-[#a3a3a3] hover:bg-[#262626]")}>{label}</button>
            ))}
          </div>
          {shown.length ? (
            <JournalTable trades={shown} onChanged={() => void mutate()} />
          ) : (
            <div className={cardClass}>
              <StateMessage kind="empty" title={tab === "open" ? "No open paper trades" : "No closed trades yet"} detail={tab === "open" ? "Log one here, or from any pattern or chart." : "A trade moves here when its stop or target is reached, or when you close it."} />
            </div>
          )}
          {data.comparison && data.comparison.rows.length > 1 && <Comparison comparison={data.comparison} />}
          {data.trades.length > 0 && (
            <section className={`${cardClass} space-y-4`}>
              <h2 className="text-lg font-bold text-white">AI review of your trades</h2>
              <ReviewPanel closedTrades={data.stats.trades} />
            </section>
          )}
        </>
      )}
    </div>
  )
}

function Stats({ stats }: { stats: Journal["stats"] }) {
  const items = [
    ["Profit or loss", formatRupees(stats.pnl), toneOf(stats.pnl)],
    ["Win rate", `${Math.round(100 * stats.winRate)}%`, "text-white"],
    ["Average result", `${formatSigned(stats.avgR, 2)}R`, toneOf(stats.avgR)],
    ["Worst fall", `${stats.maxFallR.toFixed(1)}R`, "text-white"],
  ]
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map(([label, value, tone]) => (
          <div key={label} className={cardClass}>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest">{label}</p>
            <p className={cn("text-2xl font-bold tracking-tight mt-1 tabular-nums", tone)}>{value}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-[#737373]">Closed trades, after 0.25% costs. 1R is the money you risked at the first stop.</p>
    </div>
  )
}

function Comparison({ comparison }: { comparison: NonNullable<Journal["comparison"]> }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold text-white">You and the bots</h2>
        <p className="text-sm text-[#a3a3a3] mt-1">Trades opened since {formatDay(comparison.since)} and already closed. Under 100 trades, a difference can be luck.</p>
      </div>
      <TableCard>
        <thead><tr className={headRow}><th className={th}>Trader</th><th className={`${th} text-right`}>Trades</th><th className={`${th} text-right`}>Win rate</th><th className={`${th} text-right`}>Average</th><th className={`${th} text-right`}>Worst fall</th></tr></thead>
        <tbody>
          {comparison.rows.map((row) => (
            <tr key={row.name} className={cn(bodyRow, row.isYou && "bg-blue-600/10")}>
              <td className={`${td} font-bold`}>{row.name}</td>
              <td className={num}>{row.trades}</td>
              <td className={num}>{row.trades ? `${Math.round(100 * row.winRate)}%` : "—"}</td>
              <td className={cn(num, row.trades > 0 && toneOf(row.avgR))}>{row.trades ? `${formatSigned(row.avgR, 2)}R` : "—"}</td>
              <td className={num}>{row.trades ? `${row.maxFallR.toFixed(1)}R` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
    </section>
  )
}

export default function JournalPage() {
  return (
    <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
      <JournalContent />
    </Suspense>
  )
}
