"use client"

import React from "react"
import Link from "next/link"
import { ValueChart } from "@/components/bot/value-chart"
import { cardClass, secondaryButton } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { bodyRow, headRow, linkClass, num, TableCard, td, th } from "@/components/ui/table"
import { chartLink, formatDay, formatNumber, formatPattern, formatPrice, formatSigned, statusNames, toneOf } from "@/lib/format"
import type { Backtest } from "@/lib/types"
import { cn } from "@/lib/utils"

const verdicts = {
  TOO_FEW: { title: "Too few trades to judge", detail: "At least 100 finished trades are needed.", tone: "text-amber-400" },
  NO_EDGE: { title: "No edge in this test", detail: "It did not clearly beat buying the same stocks on random days.", tone: "text-rose-500" },
  PROMISING: { title: "Better than random days in this test", detail: "Try other dates before you trust it. One good result can be luck.", tone: "text-emerald-500" },
}
const inR = (n: number) => `${formatSigned(n, 0)}R`
const PAGE = 50

export function BacktestResult({ result }: { result: Backtest }) {
  const { metrics, options, trades } = result
  const [count, setCount] = React.useState(PAGE)
  const lines = React.useMemo(() => {
    // One point a day: the running total after that day's last exit.
    const totals = new Map<string, number>()
    let total = 0
    for (const t of trades) totals.set(t.exitDay, (total += t.r))
    return [{ name: "Running total in R", color: "#3b82f6", values: [...totals].map(([day, value]) => ({ day, value })) }]
  }, [trades])
  const title = `${options.pattern ? formatPattern(options.pattern) : "All patterns"}, ${formatDay(options.from)} to ${formatDay(options.to)}`

  if (!trades.length)
    return <div className={cardClass}><StateMessage kind="empty" title="No finished trades" detail="Try more days, another pattern, or a lower match score." /></div>
  const verdict = verdicts[result.verdict]
  const rows = [
    ["Average result per trade", `${formatSigned(metrics.avgR, 3)}R ± ${metrics.margin.toFixed(3)}`, `${formatSigned(result.randomAvgR, 3)}R on random days`],
    ["Patterns found", formatNumber(result.found), `${formatNumber(result.foundInShuffled)} in shuffled prices`],
    ["Win rate", `${Math.round(100 * metrics.winRate)}%`, `${formatNumber(metrics.trades)} finished trades`],
    ["Worst fall", `${metrics.maxFallR.toFixed(1)}R`, `${formatSigned(result.totalR, 1)}R in total`],
  ]

  return (
    <section aria-label={title} className="space-y-4">
      <div className={`${cardClass} space-y-5`}>
        <div>
          <h2 className="text-lg font-bold text-white">{title}</h2>
          <p className="text-sm text-[#a3a3a3] mt-1">
            <strong className={verdict.tone}>{verdict.title}.</strong> {verdict.detail}
          </p>
        </div>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 divide-y divide-[#262626] sm:divide-y-0">
          {rows.map(([label, value, detail]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-sm text-[#a3a3a3]">{label}</dt>
              <dd className="text-right">
                <span className="block text-sm font-bold text-white tabular-nums">{value}</span>
                <span className="block text-xs text-[#737373]">{detail}</span>
              </dd>
            </div>
          ))}
        </dl>
        <ValueChart lines={lines} format={inR} />
        <p className="text-xs text-[#737373]">
          1R is the money risked on a trade. This uses today&apos;s Nifty 50 members, so results look better than they would have been. Past results do not predict future ones.
        </p>
      </div>

      <TableCard>
        <thead>
          <tr className={headRow}>
            <th className={th}>Stock</th><th className={th}>Opened</th><th className={th}>Closed</th><th className={`${th} text-right`}>Score</th>
            <th className={`${th} text-right`}>Entry</th><th className={`${th} text-right`}>Exit</th><th className={`${th} text-right`}>Result</th>
          </tr>
        </thead>
        <tbody>
          {trades.slice(-count).reverse().map((t) => (
            <tr key={`${t.symbol}-${t.pattern}-${t.day}`} className={bodyRow}>
              <td className={td}>
                <Link href={chartLink(t.symbol, `STRICT:${t.symbol}:${t.pattern}:${t.day}`)} className={linkClass}>{t.symbol}</Link>
                <span className="block text-xs text-[#737373]">{formatPattern(t.pattern)}</span>
              </td>
              <td className={`${td} whitespace-nowrap`}>{formatDay(t.entryDay)}</td>
              <td className={`${td} whitespace-nowrap`}>{formatDay(t.exitDay)}<span className="block text-xs text-[#737373]">{statusNames[t.reason]}</span></td>
              <td className={num}>{Math.round(t.matchScore)}</td>
              <td className={num}>{formatPrice(t.entry)}</td>
              <td className={num}>{formatPrice(t.exit)}</td>
              <td className={cn(num, "font-bold", toneOf(t.r))}>{formatSigned(t.r, 2)}R</td>
            </tr>
          ))}
        </tbody>
      </TableCard>
      {trades.length > count && <div className="text-center"><button onClick={() => setCount(count + 200)} className={secondaryButton}>Show more of {formatNumber(trades.length)} trades</button></div>}
    </section>
  )
}
