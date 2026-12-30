"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import { BrokerConnect } from "@/components/dashboard/broker-connect"
import { EveningSummary } from "@/components/dashboard/evening-summary"
import { Movers } from "@/components/dashboard/movers"
import { cardClass, primaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { formatDay, formatNumber, formatRupees, formatSigned, toneOf } from "@/lib/format"
import type { Account, Provider, Status } from "@/lib/types"

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <div className={cardClass}>
      <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-white tracking-tight mt-1">{value}</p>
      <p className="text-xs text-[#a3a3a3] mt-1">{detail}</p>
    </div>
  )
}

export default function DashboardPage() {
  const status = useSWR<Status>("/status", { refreshInterval: 5000 })
  const accounts = useSWR<Account[]>("/bot/accounts", { refreshInterval: 5000 })
  const providers = useSWR<Provider[]>("/ai/providers")

  if (status.error && !status.data)
    return <StateMessage kind="error" title="Could not load the dashboard" detail={messageOf(status.error)} onRetry={() => status.mutate()} />
  if (!status.data) return <StateMessage kind="loading" title="Loading" />
  const { pricesThrough, stocks, training, warnings } = status.data

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader title="Dashboard" subtitle="Finds chart patterns in Nifty 50 stocks and paper trades them. Fake money only." />

      {warnings.map((warning) => (
        <p key={warning} role="alert" className="text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl px-5 py-3">{warning}</p>
      ))}

      <EveningSummary isConnected={status.data.broker.connected} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Stat label="Prices through" value={pricesThrough ? formatDay(pricesThrough) : "None yet"} detail={`${stocks} stocks, daily candles`} />
        <Stat label="Patterns to learn from" value={formatNumber(training.patterns)} detail={`${formatNumber(training.finished)} with a known result`} />
        <Stat label="Decisions saved" value={formatNumber(training.decisions)} detail="By all bots, in one training file" />
      </div>

      <section className={`${cardClass} space-y-4`}>
        <h2 className="text-lg font-bold text-white">Paper bots</h2>
        {accounts.error && !accounts.data ? (
          <StateMessage kind="error" title="Could not load the bots" detail={messageOf(accounts.error)} onRetry={() => accounts.mutate()} />
        ) : !accounts.data ? (
          <StateMessage kind="loading" title="Loading" />
        ) : accounts.data.length === 0 ? (
          <div className="space-y-4">
            <p className="text-sm text-[#a3a3a3]">
              {providers.data?.length === 0
                ? "Start in Settings: add your Gemini API key. Then create a bot. You can also run the free bots without a key."
                : "No bots yet. Create one to see how it would have traded."}
            </p>
            <div className="flex flex-wrap gap-2">
              {providers.data?.length === 0 && <Link href="/settings" className={primaryButton}>Add Gemini key</Link>}
              <Link href="/bot" className={primaryButton}>Create a bot</Link>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-[#262626]">
            {accounts.data.map((a) => (
              <li key={a.id}>
                <Link href={`/bot?account=${a.id}`} className="flex items-center justify-between gap-4 py-3 group">
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-white truncate group-hover:text-blue-500 transition-colors">{a.name}</span>
                    <span className="block text-xs text-[#737373]">Through {formatDay(a.upTo)}</span>
                  </span>
                  <span className="text-right shrink-0">
                    <span className="block text-sm font-bold text-white">{formatRupees(a.value)}</span>
                    <span className={`block text-xs font-bold ${toneOf(a.returnPct)}`}>{formatSigned(a.returnPct)}%</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Movers />

      <BrokerConnect status={status.data} />
    </div>
  )
}
