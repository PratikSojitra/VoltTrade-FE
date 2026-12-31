"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import { cardClass, secondaryButton } from "@/components/ui/form"
import { ReviewPanel } from "@/components/review/review-panel"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { linkClass } from "@/components/ui/table"
import { chartLink, formatDay, formatNumber, formatPattern, formatPrice, formatRupees, formatSigned, toneOf } from "@/lib/format"
import type { Account, AccountDetail as Detail, Decision, Trade } from "@/lib/types"
import { cn } from "@/lib/utils"
import { ValueChart } from "./value-chart"

const th = "px-3 py-3 text-xs font-bold text-[#737373] uppercase tracking-wider whitespace-nowrap"
const td = "px-3 py-3 text-sm text-white align-top"
const num = `${td} text-right tabular-nums whitespace-nowrap`
const ENOUGH_TRADES = 100
const MORE_CALLS = 100
const MOST_CALLS = 5000 // the backend accepts no more
const reasons = { STOP: "Stop", TARGET: "Target", TIMEOUT: "Time limit" }
const actions: Record<Decision["action"], { name: string; tone: string }> = {
  TAKE: { name: "Take", tone: "text-blue-500" },
  SKIP: { name: "Skip", tone: "text-[#a3a3a3]" },
  ERROR: { name: "Error", tone: "text-rose-500" },
  RATE_LIMITED: { name: "Rate limit", tone: "text-amber-400" },
  DAILY_CAP_REACHED: { name: "Daily limit", tone: "text-amber-400" },
  CALL_LIMIT_REACHED: { name: "Call limit", tone: "text-amber-400" },
  WAITING_FOR_ANSWER: { name: "Waiting", tone: "text-amber-400" },
}

interface AccountDetailProps {
  account: Account
  twin?: Account
  refresh: number
  onMoreCalls: (maxCalls: number) => void
}

export function AccountDetail({ account, twin, refresh, onMoreCalls }: AccountDetailProps) {
  const { data, error, mutate } = useSWR<Detail>(`/bot/accounts/${account.id}`, { refreshInterval: refresh })
  const other = useSWR<Detail>(twin ? `/bot/accounts/${twin.id}` : null, { refreshInterval: refresh })
  const [tab, setTab] = React.useState<"decisions" | "trades" | "training" | "review">("decisions")

  const lines = React.useMemo(
    () => [
      ...(other.data ? [{ name: other.data.name, color: "#737373", values: other.data.values }] : []),
      ...(data ? [{ name: "Holding the index stocks", color: "#f59e0b", values: data.hold }] : []),
      ...(data ? [{ name: data.name, color: "#3b82f6", values: data.values }] : []),
    ],
    [data, other.data],
  )

  if (error && !data) return <div className={cardClass}><StateMessage kind="error" title="Could not load this bot" detail={messageOf(error)} onRetry={() => mutate()} /></div>
  if (!data) return <div className={cardClass}><StateMessage kind="loading" title="Loading" /></div>
  const tabs = [
    ["decisions", "Decisions"],
    ["trades", `Trades (${data.trades.length})`],
    ...(data.training ? [["training", "Training"]] : []),
    ["review", "AI review"],
  ] as [typeof tab, string][]
  const shown = tabs.some(([id]) => id === tab) ? tab : "decisions"

  return (
    <section aria-label={data.name} className="space-y-4">
      {data.note && <p role="alert" className="text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl px-5 py-3">{data.note}</p>}
      {data.blockedBy === "CALL_LIMIT_REACHED" && data.maxCalls + MORE_CALLS <= MOST_CALLS && (
        <button onClick={() => onMoreCalls(data.maxCalls + MORE_CALLS)} className={secondaryButton}>Allow {MORE_CALLS} more AI calls</button>
      )}
      <div className={`${cardClass} space-y-4`}>
        <div>
          <h2 className="text-lg font-bold text-white">{data.name}</h2>
          <p className="text-sm text-[#a3a3a3] mt-1">
            {data.startDay < data.liveFrom && !(data.brain === "EXTERNAL" && !data.isBlind) && `Days before ${formatDay(data.liveFrom)} are practice on past prices. `}
            {data.brain === "AI" && `${data.callsUsed} of ${data.maxCalls} AI calls used, ${formatNumber(data.choices.tokens)} tokens. `}
            {data.brain === "EXTERNAL" && `An AI chat decides. Its MCP server must run in the mode "${data.isBlind ? "blind" : "open"}". `}
            {data.choices.errors > 0 && (data.brain === "EXTERNAL" ? `Patterns missed: ${data.choices.errors}.` : `${data.choices.errors} answers could not be used.`)}
          </p>
        </div>
        <Verdict account={data} />
        {data.check.problems.length > 0 ? (
          <ul role="alert" className="text-sm text-rose-500 space-y-1">{data.check.problems.slice(0, 5).map((p) => <li key={p}>Self-check: {p}.</li>)}</ul>
        ) : data.check.trades > 0 && (
          <p className="text-sm text-[#a3a3a3]">Self-check: all {formatNumber(data.check.trades)} trades match the stored prices, and the money adds up.</p>
        )}
        {data.values.length > 0 && (
          <p className="text-sm text-[#a3a3a3]">
            Holding all index stocks instead would have made <strong className={toneOf(data.holdReturnPct)}>{formatSigned(data.holdReturnPct)}%</strong>. This bot made <strong className={toneOf(data.returnPct)}>{formatSigned(data.returnPct)}%</strong>.
          </p>
        )}
        {data.values.length > 0 ? <ValueChart lines={lines} /> : <StateMessage kind="empty" title="No trading days yet" detail="This bot starts with the next day of prices." />}
      </div>

      <div className={cn(cardClass, "p-0")}>
        <div className="flex gap-1 p-2 border-b border-[#262626]">
          {tabs.map(([id, label]) => (
            <button
              key={id} onClick={() => setTab(id)} aria-pressed={shown === id}
              className={cn("px-4 py-2 rounded-lg text-sm font-bold transition-all", shown === id ? "bg-blue-600/10 text-blue-500" : "text-[#737373] hover:text-[#a3a3a3] hover:bg-[#262626]")}
            >
              {label}
            </button>
          ))}
        </div>
        {shown === "decisions" && <Decisions rows={data.decisions} isChat={data.brain === "EXTERNAL"} />}
        {shown === "trades" && <Trades rows={data.trades} />}
        {shown === "training" && data.training && <Training training={data.training} />}
        {shown === "review" && <div className="p-5"><ReviewPanel accountId={data.id} closedTrades={data.closed.trades} /></div>}
      </div>
    </section>
  )
}

/** Does the brain choose well? Compares the patterns it took with the ones it skipped. */
function Verdict({ account }: { account: Detail }) {
  const { take, skip } = account.choices
  if (account.brain === "RULES")
    return <p className="text-sm text-[#a3a3a3]">This bot takes every pattern. Other bots must do better than this to be useful.</p>
  if (take.trades < ENOUGH_TRADES || skip.trades < 30)
    return (
      <p className="text-sm text-[#a3a3a3]">
        <strong className="text-white">Too early to judge.</strong> {take.trades} of the patterns it took have finished; {ENOUGH_TRADES} are needed.
        {take.trades > 0 && skip.trades > 0 && ` So far: took ${formatSigned(take.avgR, 2)}R, skipped ${formatSigned(skip.avgR, 2)}R on average.`}
      </p>
    )
  const difference = take.avgR - skip.avgR
  const margin = Math.hypot(take.margin, skip.margin)
  const text = difference > margin ? "It chose better patterns than it skipped." : difference < -margin ? "It skipped better patterns than it took." : "No clear skill at choosing patterns."
  return (
    <p className="text-sm text-[#a3a3a3]">
      <strong className="text-white">{text}</strong> Took {formatSigned(take.avgR, 2)}R, skipped {formatSigned(skip.avgR, 2)}R on average. 1R is the money risked on a trade.
    </p>
  )
}

function Decisions({ rows, isChat }: { rows: Decision[]; isChat: boolean }) {
  if (!rows.length) return <StateMessage kind="empty" title="No decisions yet" detail="New patterns appear on most trading days." />
  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead><tr className="border-b border-[#262626]">
          <th className={th}>Day</th><th className={th}>Stock</th><th className={th}>Decision</th><th className={th}>Reason</th><th className={`${th} text-right`}>Result</th>
        </tr></thead>
        <tbody>
          {rows.map((d) => (
            <tr key={`${d.day}-${d.symbol}-${d.pattern}`} className="border-b border-[#262626] last:border-0">
              <td className={`${td} whitespace-nowrap`}>{formatDay(d.day)}</td>
              <td className={td}><Link href={chartLink(d.symbol, d.caseId.startsWith("STRICT") ? d.caseId : undefined)} className={linkClass}>{d.symbol}</Link><span className="block text-xs text-[#737373] whitespace-nowrap">{formatPattern(d.pattern)}</span></td>
              <td className={td}>
                <span className={cn("font-bold", actions[d.action].tone)}>{isChat && d.action === "ERROR" ? "Missed" : actions[d.action].name}</span>
                {d.outcome && <span className="block text-xs text-[#737373] whitespace-nowrap">{d.outcome}</span>}
              </td>
              <td className={cn(td, "text-[#a3a3a3] min-w-[170px]")}>{d.reason}</td>
              <td className={cn(num, d.resultR === null ? "text-[#737373]" : toneOf(d.resultR))}>{d.resultR === null ? "—" : `${formatSigned(d.resultR, 2)}R`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const PAGE = 50
function Trades({ rows }: { rows: Trade[] }) {
  const [count, setCount] = React.useState(PAGE)
  if (!rows.length) return <StateMessage kind="empty" title="No paper trades yet" detail="A trade opens the morning after a pattern is taken." />
  return (
    <div className="overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-collapse">
        <thead><tr className="border-b border-[#262626]">
          <th className={th}>Stock</th><th className={th}>Opened</th><th className={th}>Closed</th><th className={`${th} text-right`}>Qty</th><th className={`${th} text-right`}>Entry</th>
          <th className={`${th} text-right`}>Target, stop</th><th className={`${th} text-right`}>Exit or last</th><th className={`${th} text-right`}>Result</th>
        </tr></thead>
        <tbody>
          {rows.slice(0, count).map((t) => (
            <tr key={`${t.symbol}-${t.entryDay}`} className="border-b border-[#262626] last:border-0">
              <td className={td}><Link href={chartLink(t.symbol, t.caseId.startsWith("STRICT") ? t.caseId : undefined)} className={linkClass}>{t.symbol}</Link><span className="block text-xs text-[#737373] whitespace-nowrap">{formatPattern(t.pattern)}</span></td>
              <td className={`${td} whitespace-nowrap`}>{formatDay(t.entryDay)}</td>
              <td className={`${td} whitespace-nowrap`}>{t.exitDay ? formatDay(t.exitDay) : "Open"}{t.reason && <span className="block text-xs text-[#737373]">{reasons[t.reason]}</span>}</td>
              <td className={num}>{formatNumber(t.qty)}</td><td className={num}>{formatPrice(t.entry)}</td><td className={num}>{formatPrice(t.target)}<span className="block text-[#a3a3a3]">{formatPrice(t.stop)}</span></td>
              <td className={num}>{formatPrice(t.exit ?? t.last ?? t.entry)}</td>
              <td className={cn(num, toneOf(t.pnl))}>{formatRupees(t.pnl)}<span className="block text-xs">{formatSigned(t.r, 2)}R</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > count && <div className="p-4 text-center"><button onClick={() => setCount(count + PAGE)} className={secondaryButton}>Show more</button></div>}
    </div>
  )
}

function Training({ training }: { training: NonNullable<Detail["training"]> }) {
  return (
    <div className="p-5 space-y-4">
      <p className="text-sm text-[#a3a3a3]">
        {training.inUse ? <>The model in use learned from <strong className="text-white">{formatNumber(training.trainedOn)}</strong> finished patterns through {formatDay(training.inUse)}. </> : "No model yet. "}
        A new model is trained every week and must beat the current one on 100 patterns neither has seen. {training.waiting} {training.waiting === 1 ? "model is" : "models are"} being tested now.
      </p>
      <p className="text-sm text-[#a3a3a3]">In our tests on 2020 to 2026, training led to more wins and smaller falls, but not more profit per trade.</p>
      {training.history.length > 0 && (
        <ul className="divide-y divide-[#262626]">
          {training.history.map((h) => (
            <li key={`${h.day}-${h.modelId}`} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
              <span className="text-white">{formatDay(h.day)}: {h.promoted ? "new model took over" : "new model rejected"}</span>
              <span className="text-[#a3a3a3] tabular-nums">New {formatSigned(h.candidate.avgR, 2)}R, old {formatSigned(h.inUse.avgR, 2)}R per trade</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
