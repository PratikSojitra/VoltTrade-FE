"use client"

import React, { Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { CandleChart } from "@/components/chart/candle-chart"
import { IntradayChart } from "@/components/chart/intraday-chart"
import { WatchButton } from "@/components/watchlist/watch-button"
import { cardClass, secondaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { chartLink, formatDay, formatPattern, formatPrice, formatSigned, journalLink, statusNames, statusTone, toneOf } from "@/lib/format"
import type { Candle, Pattern, PatternShape, Stock, Timeframe } from "@/lib/types"
import { cn } from "@/lib/utils"

const timeframes = [["5m", "5 min"], ["15m", "15 min"], ["1h", "1 hour"]] as const
const ranges = [["3 months", 63], ["1 year", 250], ["3 years", 750], ["All", 5000]] as const

function ChartContent() {
  const router = useRouter()
  const params = useSearchParams()
  const symbol = params.get("symbol") ?? ""
  const patternId = params.get("pattern")
  const query = encodeURIComponent(symbol)
  const { data, error, mutate } = useSWR<{ name: string; candles: Candle[] }>(symbol ? `/candles?symbol=${query}&limit=5000` : null, { revalidateOnFocus: false })
  const stocks = useSWR<Stock[]>("/stocks")
  const patterns = useSWR<{ total: number; patterns: Pattern[] }>(symbol ? `/patterns?symbol=${query}&limit=200` : null)
  const shape = useSWR<PatternShape>(patternId ? `/patterns/shape?id=${encodeURIComponent(patternId)}` : null)
  const [days, setDays] = React.useState(250)
  const [timeframe, setTimeframe] = React.useState<Timeframe | null>(null)
  const stock = stocks.data?.find((s) => s.symbol === symbol)

  if (!symbol) return <StateMessage kind="empty" title="No stock chosen" detail="Search for a stock at the top of the page." />
  if (error) return <StateMessage kind="error" title={`Could not show ${symbol}`} detail={messageOf(error)} onRetry={() => mutate()} />
  if (!data) return <StateMessage kind="loading" title="Loading chart" />
  if (!data.candles.length) return <StateMessage kind="empty" title="No prices yet" detail="Connect Angel One on the dashboard to download them." />
  const selected = patternId && shape.data?.symbol === symbol ? shape.data : undefined
  const choice = (isOn: boolean) => cn("px-3 py-1.5 rounded-lg text-sm font-bold transition-all", isOn ? "bg-blue-600/10 text-blue-500" : "text-[#737373] hover:text-[#a3a3a3] hover:bg-[#262626]")
  // Patterns are found on daily candles, so choosing one goes back to them.
  const isDaily = timeframe === null || selected !== undefined
  const leavePattern = () => { if (patternId) router.replace(chartLink(symbol), { scroll: false }) }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader
        title={symbol}
        subtitle={data.name}
        actions={
          stock && (
            <>
              <div className="text-right mr-2">
                <p className="text-xl font-bold text-white tabular-nums">₹{formatPrice(stock.close)}</p>
                <p className={cn("text-xs font-bold tabular-nums", toneOf(stock.change))}>
                  {formatSigned(stock.changePct, 2)}% on {formatDay(stock.day)}
                </p>
              </div>
              <WatchButton stock={stock} />
              <Link href={journalLink(symbol, selected?.id)} className={secondaryButton}>Log paper trade</Link>
            </>
          )
        }
      />

      <section className={`${cardClass} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {timeframes.map(([value, label]) => (
              <button key={value} aria-pressed={!isDaily && timeframe === value} onClick={() => { setTimeframe(value); leavePattern() }} className={choice(!isDaily && timeframe === value)}>{label}</button>
            ))}
            {ranges.map(([label, value]) => (
              <button
                key={label}
                aria-pressed={isDaily && !selected && days === value}
                onClick={() => {
                  setDays(value)
                  setTimeframe(null)
                  leavePattern()
                }}
                className={choice(isDaily && !selected && days === value)}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[#737373]">{isDaily ? "Daily candles" : "Regular trading hours, Indian time"}, adjusted for splits and bonuses</p>
        </div>
        {isDaily ? <CandleChart candles={data.candles} shape={selected} days={days} /> : <IntradayChart key={symbol} symbol={symbol} timeframe={timeframe!} />}
        {selected && (
          <p className="text-sm text-[#a3a3a3]">
            <strong className="text-white">{formatPattern(selected.pattern)}</strong>, {formatDay(selected.day)}. Match score {Math.round(selected.matchScore)}: how closely the shape matches, not a chance of profit.
          </p>
        )}
        {patternId && shape.error && <p role="alert" className="text-sm text-rose-500">{messageOf(shape.error)}</p>}
      </section>

      <section className={cn(cardClass, "p-0")}>
        <h2 className="text-lg font-bold text-white p-5 pb-3">Patterns in {symbol}</h2>
        {patterns.error && !patterns.data ? (
          <StateMessage kind="error" title="Could not load the patterns" detail={messageOf(patterns.error)} onRetry={() => patterns.mutate()} />
        ) : !patterns.data ? (
          <StateMessage kind="loading" title="Loading" />
        ) : patterns.data.patterns.length === 0 ? (
          <StateMessage kind="empty" title="No patterns found in this stock" />
        ) : (
          <ul className="divide-y divide-[#262626] max-h-[360px] overflow-y-auto custom-scrollbar">
            {patterns.data.patterns.map((p) => (
              <li key={p.id}>
                <Link href={chartLink(symbol, p.id)} scroll={false} aria-current={p.id === patternId ? "true" : undefined} className={cn("flex items-center justify-between gap-4 px-5 py-3 hover:bg-[#262626]/40 transition-colors", p.id === patternId && "bg-blue-600/10")}>
                  <span>
                    <span className="block text-sm font-bold text-white">{formatPattern(p.pattern)}</span>
                    <span className="block text-xs text-[#737373]">{formatDay(p.day)}, match score {Math.round(p.matchScore)}</span>
                  </span>
                  <span className="text-right">
                    <span className={cn("block text-sm font-bold", statusTone[p.status])}>{statusNames[p.status]}</span>
                    {p.r !== null && <span className={cn("block text-xs tabular-nums", toneOf(p.r))}>{formatSigned(p.r, 2)}R</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default function ChartPage() {
  return (
    <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
      <ChartContent />
    </Suspense>
  )
}
