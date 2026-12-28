"use client"

import React, { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { Trash2 } from "lucide-react"
import { BacktestForm } from "@/components/backtest/backtest-form"
import { BacktestResult } from "@/components/backtest/backtest-result"
import { cardClass, FormMessage } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { api, messageOf } from "@/lib/api"
import { formatDay, formatPattern, formatSigned, toneOf } from "@/lib/format"
import type { Backtest, BacktestSummary, Status } from "@/lib/types"
import { cn } from "@/lib/utils"

const short = { TOO_FEW: "Too few trades", NO_EDGE: "No edge", PROMISING: "Better than random" }

function BacktestContent() {
  const router = useRouter()
  const runId = useSearchParams().get("run")
  const status = useSWR<Status>("/status")
  const list = useSWR<BacktestSummary[]>("/backtests")
  const run = useSWR<Backtest>(runId ? `/backtests/${encodeURIComponent(runId)}` : null, { revalidateOnFocus: false })
  const [problem, setProblem] = React.useState<string | null>(null)
  const show = (id: number) => router.replace(`/backtest?run=${id}`, { scroll: false })

  async function remove(b: BacktestSummary) {
    if (!window.confirm("Delete this backtest?")) return
    setProblem(null)
    try {
      await api(`/backtests/${b.id}`, "DELETE")
      if (String(b.id) === runId) router.replace("/backtest", { scroll: false })
    } catch (error) {
      setProblem(messageOf(error))
    }
    void list.mutate()
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader title="Backtest" subtitle="How a pattern would have done on past prices, next to random entries." />
      {status.data?.pricesThrough ? (
        <BacktestForm lastDay={status.data.pricesThrough} onDone={(result) => { void list.mutate(); show(result.id) }} />
      ) : (
        <div className={cardClass}>
          {status.error ? <StateMessage kind="error" title="Could not load the prices" detail={messageOf(status.error)} onRetry={() => status.mutate()} />
            : status.data ? <StateMessage kind="empty" title="No prices yet" detail="Connect Angel One on the dashboard to download them." />
            : <StateMessage kind="loading" title="Loading" />}
        </div>
      )}

      {runId && (run.data ? <BacktestResult key={run.data.id} result={run.data} /> : (
        <div className={cardClass}>
          {run.error ? <StateMessage kind="error" title="Could not load this backtest" detail={messageOf(run.error)} onRetry={() => run.mutate()} /> : <StateMessage kind="loading" title="Loading" />}
        </div>
      ))}

      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      {list.data && list.data.length > 0 && (
        <section className={cn(cardClass, "p-0")}>
          <h2 className="text-lg font-bold text-white p-5 pb-3">Earlier backtests</h2>
          <ul className="divide-y divide-[#262626]">
            {list.data.map((b) => (
              <li key={b.id} className={cn("flex items-center gap-2 pr-3", String(b.id) === runId && "bg-blue-600/10")}>
                <button onClick={() => show(b.id)} className="flex-1 flex items-center justify-between gap-4 px-5 py-3 text-left hover:bg-[#262626]/40 transition-colors">
                  <span>
                    <span className="block text-sm font-bold text-white">{b.options.pattern ? formatPattern(b.options.pattern) : "All patterns"}</span>
                    <span className="block text-xs text-[#737373]">{formatDay(b.options.from)} to {formatDay(b.options.to)}, score {b.options.minScore}+, {b.options.holdBars} days</span>
                  </span>
                  <span className="text-right">
                    <span className={cn("block text-sm font-bold tabular-nums", toneOf(b.metrics.avgR))}>{b.metrics.trades ? `${formatSigned(b.metrics.avgR, 3)}R` : "—"}</span>
                    <span className="block text-xs text-[#737373]">{short[b.verdict]}</span>
                  </span>
                </button>
                <button onClick={() => remove(b)} aria-label="Delete this backtest" title="Delete" className="p-2 rounded-lg text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-colors"><Trash2 aria-hidden className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export default function BacktestPage() {
  return (
    <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
      <BacktestContent />
    </Suspense>
  )
}
