"use client"

import React, { Suspense } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR from "swr"
import { cardClass, Field, inputClass, secondaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { bodyRow, headRow, linkClass, num, TableCard, td, th } from "@/components/ui/table"
import { messageOf } from "@/lib/api"
import { chartLink, formatDay, formatNumber, formatPattern, formatPrice, formatSigned, journalLink, patternNames, statusNames, statusTone, toneOf } from "@/lib/format"
import type { Pattern } from "@/lib/types"
import { cn } from "@/lib/utils"

const PAGE = 100

function PatternsContent() {
  const router = useRouter()
  const params = useSearchParams()
  const status = params.get("status") ?? "OPEN"
  const pattern = params.get("pattern") ?? ""
  const minScore = params.get("minScore") ?? ""
  const [limit, setLimit] = React.useState(PAGE)
  const query = new URLSearchParams({ limit: String(limit), ...(status !== "ALL" && { status }), ...(pattern && { pattern }), ...(minScore && { minScore }) })
  const { data, error, mutate } = useSWR<{ total: number; patterns: Pattern[] }>(`/patterns?${query}`, { keepPreviousData: true })

  // Filters live in the address, so a reload or a shared link keeps them.
  function set(name: string, value: string) {
    const next = new URLSearchParams(params)
    if (value) next.set(name, value)
    else next.delete(name)
    setLimit(PAGE)
    router.replace(`/patterns?${next}`, { scroll: false })
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader title="Patterns" subtitle="Every breakout the scanner found in daily candles since 2017." />
      <div className={`${cardClass} grid grid-cols-1 sm:grid-cols-3 gap-4`}>
        <Field id="status" label="Status">
          <select id="status" value={status} onChange={(e) => set("status", e.target.value)} className={inputClass}>
            <option value="OPEN">New and active</option>
            <option value="ALL">All</option>
            {Object.entries(statusNames).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </Field>
        <Field id="pattern" label="Pattern">
          <select id="pattern" value={pattern} onChange={(e) => set("pattern", e.target.value)} className={inputClass}>
            <option value="">All</option>
            {patternNames.map((id) => <option key={id} value={id}>{formatPattern(id)}</option>)}
          </select>
        </Field>
        <Field id="minScore" label="Match score at least">
          <select id="minScore" value={minScore} onChange={(e) => set("minScore", e.target.value)} className={inputClass}>
            <option value="">Any</option>
            {["60", "65", "70", "75"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
      </div>

      {data?.patterns.length ? (
        <>
          <p className="text-sm text-[#a3a3a3]">
            {formatNumber(data.total)} {data.total === 1 ? "pattern" : "patterns"}, newest first. The match score says how closely the shape matches, not the chance of profit.
          </p>
          <TableCard>
            <thead>
              <tr className={headRow}>
                <th className={th}>Stock</th><th className={th}>Breakout day</th><th className={`${th} text-right`}>Score</th><th className={`${th} text-right`}>Breakout</th>
                <th className={`${th} text-right`}>Stop</th><th className={`${th} text-right`}>Target</th><th className={th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.patterns.map((p) => (
                <tr key={p.id} className={bodyRow}>
                  <td className={td}>
                    <Link href={chartLink(p.symbol, p.id)} className={linkClass}>{p.symbol}</Link>
                    <span className="block text-xs text-[#737373] whitespace-nowrap">{formatPattern(p.pattern)}</span>
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{formatDay(p.day)}</td>
                  <td className={num}>{Math.round(p.matchScore)}</td>
                  <td className={num}>{formatPrice(p.level)}</td>
                  <td className={num}>{formatPrice(p.stop)}</td>
                  <td className={num}>{formatPrice(p.target)}</td>
                  <td className={`${td} whitespace-nowrap`}>
                    <span className={cn("font-bold", statusTone[p.status])}>{statusNames[p.status]}</span>
                    {(p.status === "WAITING" || p.status === "ACTIVE") && <Link href={journalLink(p.symbol, p.id)} className="block text-xs font-medium text-[#a3a3a3] hover:text-white underline underline-offset-2">Log paper trade</Link>}
                    {p.r !== null && <span className={cn("block text-xs tabular-nums", toneOf(p.r))}>{formatSigned(p.r, 2)}R</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableCard>
          {data.total > data.patterns.length && <div className="text-center"><button onClick={() => setLimit(Math.min(2000, limit + PAGE))} className={secondaryButton}>Show more</button></div>}
        </>
      ) : (
        <div className={cardClass}>
          {error && !data ? (
            <StateMessage kind="error" title="Could not load the patterns" detail={messageOf(error)} onRetry={() => mutate()} />
          ) : !data ? (
            <StateMessage kind="loading" title="Loading" />
          ) : (
            <StateMessage kind="empty" title="No patterns match these filters" />
          )}
        </div>
      )}
    </div>
  )
}

export default function PatternsPage() {
  return (
    <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
      <PatternsContent />
    </Suspense>
  )
}
