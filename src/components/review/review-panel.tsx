"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import { ModelPicker, type ModelChoice } from "@/components/settings/model-picker"
import { FormMessage, primaryButton } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { api, messageOf } from "@/lib/api"
import { formatNumber } from "@/lib/format"
import type { Provider, Review } from "@/lib/types"

const when = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })
const MIN_TRADES = 5

interface ReviewPanelProps {
  /** Leave out for the journal. */
  accountId?: number
  closedTrades: number
}

/** Asks an AI to look for habits in the closed trades. */
export function ReviewPanel({ accountId, closedTrades }: ReviewPanelProps) {
  const providers = useSWR<Provider[]>("/ai/providers")
  const reviews = useSWR<Review[]>(accountId === undefined ? "/reviews" : `/reviews?accountId=${accountId}`)
  const [choice, setChoice] = React.useState<ModelChoice>({ model: "" })
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isAsking, setIsAsking] = React.useState(false)

  async function ask(event: React.FormEvent) {
    event.preventDefault()
    setIsAsking(true)
    setProblem(null)
    try {
      await api<Review>("/reviews", "POST", { providerId: choice.providerId ?? providers.data![0].id, model: choice.model, ...(accountId !== undefined && { accountId }) })
      await reviews.mutate()
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setIsAsking(false)
    }
  }

  return (
    <div className="space-y-5">
      {closedTrades < MIN_TRADES ? (
        <p className="text-sm text-[#a3a3a3]">A review needs at least {MIN_TRADES} closed trades. There {closedTrades === 1 ? "is" : "are"} {closedTrades} so far.</p>
      ) : providers.data?.length === 0 ? (
        <p className="text-sm text-[#a3a3a3]">Add an API key in <Link href="/settings" className="text-blue-500 hover:text-blue-400 font-bold">Settings</Link> to get reviews.</p>
      ) : (
        providers.data && (
          <form onSubmit={ask} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4"><ModelPicker id="review" providers={providers.data} value={choice} onChange={setChoice} /></div>
            <p className="text-xs text-[#737373]">
              One AI call for the last 80 closed trades. No stock names, dates, or prices are sent.{accountId === undefined && " Your notes are sent as you wrote them."}
            </p>
            {problem && <FormMessage kind="error">{problem}</FormMessage>}
            <button disabled={isAsking} className={primaryButton}>{isAsking ? "Reading the trades" : "Ask for a review"}</button>
          </form>
        )
      )}
      {reviews.error && !reviews.data && <StateMessage kind="error" title="Could not load earlier reviews" detail={messageOf(reviews.error)} onRetry={() => reviews.mutate()} />}
      {reviews.data?.map((r, i) => (
        <details key={r.id} open={i === 0} className="border-t border-[#262626] pt-4">
          <summary className="cursor-pointer text-sm font-bold text-white">
            {when.format(new Date(r.at))}
            <span className="ml-2 font-normal text-xs text-[#737373]">{r.provider}: {r.model}, {r.trades} trades, {formatNumber(r.tokens)} tokens</span>
          </summary>
          <div className="mt-3 space-y-4 text-sm text-[#a3a3a3] max-w-3xl">
            <p>{r.summary}</p>
            {r.findings.length > 0 && (
              <ul className="space-y-2">
                {r.findings.map((f) => <li key={f.finding}><strong className="block text-white">{f.finding}</strong>{f.evidence}</li>)}
              </ul>
            )}
            {r.suggestions.length > 0 && (
              <div>
                <h3 className="font-bold text-white mb-1">To try</h3>
                <ul className="list-disc pl-5 space-y-1">{r.suggestions.map((s) => <li key={s}>{s}</li>)}</ul>
              </div>
            )}
            <p className="text-xs text-[#737373]">Written by an AI. It can be wrong. Check it against your trades.</p>
          </div>
        </details>
      ))}
    </div>
  )
}
