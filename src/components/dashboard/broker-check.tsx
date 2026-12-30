"use client"

import React from "react"
import useSWR from "swr"
import { FormMessage, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import { formatTime } from "@/lib/format"
import type { BrokerCheckState, CheckStatus } from "@/lib/types"

const statuses: Record<CheckStatus, { name: string; tone: string }> = {
  OK: { name: "OK", tone: "text-emerald-500" },
  LOOK: { name: "Note", tone: "text-amber-400" },
  WRONG: { name: "Wrong", tone: "text-rose-500" },
  SKIPPED: { name: "Skipped", tone: "text-[#a3a3a3]" },
}

/** Tests real answers of Angel One before the app relies on them. */
export function BrokerCheck({ isConnected }: { isConnected: boolean }) {
  const { data, mutate } = useSWR<BrokerCheckState>("/intraday/check", { refreshInterval: (latest?: BrokerCheckState) => (latest?.progress ? 2000 : 0) })
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isCopied, setIsCopied] = React.useState(false)
  const result = data?.result

  async function start() {
    setProblem(null)
    setIsCopied(false)
    try {
      await mutate(await api<BrokerCheckState>("/intraday/check", "POST"), { revalidate: false })
    } catch (error) {
      setProblem(messageOf(error))
    }
  }

  async function copy() {
    if (!result) return
    const lines = result.checks.map((c) => `${statuses[c.status].name}: ${c.title}. ${c.detail}`)
    try {
      await navigator.clipboard.writeText([`VoltTrade check of Angel One, ${formatTime(result.at)}`, ...lines].join("\n"))
      setIsCopied(true)
    } catch {
      setProblem("Could not copy. Select the text and copy it by hand.")
    }
  }

  if (!isConnected && !result) return null
  return (
    <div className="space-y-3 border-t border-[#262626] pt-4">
      <div className="flex flex-wrap items-center gap-2">
        {isConnected && <button onClick={() => void start()} disabled={!data || data.progress !== null} className={secondaryButton}>{data?.progress ? "Checking" : "Check Angel One"}</button>}
        {result && !data?.progress && <button onClick={() => void copy()} className={secondaryButton}>Copy result</button>}
        {isCopied && <FormMessage kind="success">Copied. It holds no key or password.</FormMessage>}
      </div>
      {data?.progress ? (
        <p role="status" className="text-sm text-[#a3a3a3]">{data.progress}. This takes up to 3 minutes.</p>
      ) : !result && (
        <p className="text-xs text-[#737373]">Compares real answers of Angel One with what the app expects. Do it once, before you rely on new prices. It only reads.</p>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      {result && !data?.progress && (
        <>
          <p className="text-xs text-[#737373]">Checked on {formatTime(result.at)}</p>
          <ul aria-label="Result of the check" className="divide-y divide-[#262626]">
            {result.checks.map((c) => (
              <li key={c.id} className="flex gap-4 py-3 text-sm">
                <span className={`w-16 shrink-0 font-bold ${statuses[c.status].tone}`}>{statuses[c.status].name}</span>
                <span className="min-w-0"><span className="block font-bold text-white">{c.title}</span><span className="block text-[#a3a3a3] break-words">{c.detail}</span></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
