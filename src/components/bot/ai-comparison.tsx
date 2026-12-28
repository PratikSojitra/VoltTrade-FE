"use client"

import useSWR from "swr"
import { bodyRow, headRow, num, TableCard, td, th } from "@/components/ui/table"
import { formatSigned, toneOf } from "@/lib/format"
import type { Comparison, Metrics } from "@/lib/types"
import { cn } from "@/lib/utils"

function Average({ metrics }: { metrics: Metrics }) {
  if (!metrics.trades) return <td className={num}>—</td>
  return (
    <td className={cn(num, toneOf(metrics.avgR))}>
      {formatSigned(metrics.avgR, 2)}R<span className="block text-xs text-[#737373]">{metrics.trades} patterns</span>
    </td>
  )
}

/** Appears once there are two AI bots. Uses only patterns that all of them judged, so the test is fair. */
export function AiComparison({ refresh }: { refresh: number }) {
  const { data } = useSWR<Comparison | null>("/bot/compare", { refreshInterval: refresh })
  if (!data) return null
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold text-white">AI models on the same patterns</h2>
        <p className="text-sm text-[#a3a3a3] mt-1">
          {data.patterns === 0
            ? "The AI bots have no finished patterns in common yet. Start them from the same day to compare them."
            : `${data.patterns} finished patterns that every AI bot judged. Taking all of them made ${formatSigned(data.all.avgR, 2)}R on average. A good AI has a clearly higher "took" than "skipped".`}
        </p>
      </div>
      {data.patterns > 0 && (
        <>
          <TableCard>
            <thead><tr className={headRow}><th className={th}>Bot</th><th className={`${th} text-right`}>Took</th><th className={`${th} text-right`}>Skipped</th><th className={`${th} text-right`}>Difference</th></tr></thead>
            <tbody>
              {data.rows.map((row) => {
                const difference = row.take.trades && row.skip.trades ? row.take.avgR - row.skip.avgR : null
                return (
                  <tr key={row.id} className={bodyRow}>
                    <td className={td}><span className="font-bold">{row.name}</span><span className="block text-xs text-[#737373]">{row.provider}: {row.model}</span></td>
                    <Average metrics={row.take} />
                    <Average metrics={row.skip} />
                    <td className={cn(num, difference !== null && toneOf(difference))}>{difference === null ? "—" : `${formatSigned(difference, 2)}R`}</td>
                  </tr>
                )
              })}
            </tbody>
          </TableCard>
          {data.patterns < 200 && <p className="text-xs text-[#737373]">Under 200 patterns, a difference is often luck.</p>}
        </>
      )}
    </section>
  )
}
