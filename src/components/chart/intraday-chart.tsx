"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import type { UTCTimestamp } from "lightweight-charts"
import { createPriceChart, volumeColor } from "@/components/chart/candle-chart"
import { FormMessage, secondaryButton } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { api, messageOf } from "@/lib/api"
import { formatDay } from "@/lib/format"
import type { Intraday, Status, Timeframe } from "@/lib/types"

const names = { "5m": "5-minute", "15m": "15-minute", "1h": "1-hour" }
/** The chart library knows no time zones, so it gets Indian clock time as if it were UTC. */
const toIndianClock = (time: number) => (time + 19_800) as UTCTimestamp
const SHOWN = 150

/** Shows what is stored, and lets the backend fetch what is missing from Angel One. */
export function IntradayChart({ symbol, timeframe }: { symbol: string; timeframe: Timeframe }) {
  const { data, error, mutate } = useSWR<Intraday>(`/intraday?symbol=${encodeURIComponent(symbol)}&tf=${timeframe}&limit=5000`, { keepPreviousData: true })
  const status = useSWR<Status>("/status")
  const isConnected = status.data?.broker.connected ?? false
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isLoading, setIsLoading] = React.useState(false)

  const load = React.useCallback(async () => {
    setIsLoading(true)
    setProblem(null)
    try {
      await api("/intraday/load", "POST", { symbol })
      await mutate()
    } catch (reason) {
      setProblem(messageOf(reason))
    } finally {
      setIsLoading(false)
    }
  }, [symbol, mutate])

  // Once for each opened chart: the newest prices.
  const isAsked = React.useRef(false)
  React.useEffect(() => {
    if (!isConnected || isAsked.current) return
    isAsked.current = true
    void load()
  }, [isConnected, load])

  if (error && !data) return <StateMessage kind="error" title="Could not load the intraday prices" detail={messageOf(error)} onRetry={() => mutate()} />
  if (!data || (isLoading && !data.candles.length)) return <StateMessage kind="loading" title={isLoading ? "Downloading from Angel One" : "Loading"} />
  return (
    <div className="space-y-3">
      {data.candles.length ? (
        <Chart candles={data.candles} name={names[timeframe]} />
      ) : (
        <StateMessage kind="empty" title="No intraday prices yet" detail={isConnected ? "Angel One sent none for this stock." : "They are downloaded when you open this chart while Angel One is connected."} />
      )}
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#737373]">
        {data.from && data.through && <span>{formatDay(data.from)} to {formatDay(data.through)}</span>}
        {isConnected
          ? data.hasOlder && <button onClick={() => void load()} disabled={isLoading} className={secondaryButton}>{isLoading ? "Downloading" : "Load older prices"}</button>
          : <span>Connect Angel One on the <Link href="/" className="font-bold text-blue-500 hover:text-blue-400">dashboard</Link> to get more.</span>}
      </div>
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
    </div>
  )
}

function Chart({ candles, name }: { candles: Intraday["candles"]; name: string }) {
  const container = React.useRef<HTMLDivElement>(null)
  const parts = React.useRef<ReturnType<typeof createPriceChart> | null>(null)

  React.useEffect(() => {
    const created = createPriceChart(container.current!, true)
    parts.current = created
    return () => {
      parts.current = null
      created.chart.remove()
    }
  }, [])

  React.useEffect(() => {
    const p = parts.current!
    p.candles.setData(candles.map(({ time, open, high, low, close }) => ({ time: toIndianClock(time), open, high, low, close })))
    p.volume.setData(candles.map((c) => ({ time: toIndianClock(c.time), value: c.volume, color: volumeColor(c) })))
    p.chart.timeScale().setVisibleLogicalRange({ from: candles.length - SHOWN, to: candles.length + 3 })
  }, [candles])

  return <div ref={container} className="h-[460px] w-full" role="img" aria-label={`${name} candlestick chart with volume`} />
}
