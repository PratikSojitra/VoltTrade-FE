"use client"

import React from "react"
import Link from "next/link"
import { Field, FormMessage, inputClass, primaryButton, secondaryButton } from "@/components/ui/form"
import { bodyRow, headRow, linkClass, num, TableCard, td, th } from "@/components/ui/table"
import { api, messageOf } from "@/lib/api"
import { chartLink, formatDay, formatNumber, formatPattern, formatPrice, formatRupees, formatSigned, formatTime, roundPrice, toneOf } from "@/lib/format"
import type { JournalTrade } from "@/lib/types"
import { cn } from "@/lib/utils"

const reasons = { STOP: "Stop hit", TARGET: "Target reached", MANUAL: "Closed by you" }

export function JournalTable({ trades, onChanged }: { trades: JournalTrade[]; onChanged: () => void }) {
  const [openId, setOpenId] = React.useState<number | null>(null)
  return (
    <TableCard>
      <thead>
        <tr className={headRow}>
          <th className={th}>Stock</th><th className={th}>Opened</th><th className={`${th} text-right`}>Qty</th><th className={`${th} text-right`}>Entry</th>
          <th className={`${th} text-right`}>Target, stop</th><th className={`${th} text-right`}>Exit or last</th><th className={`${th} text-right`}>Result</th><th className={th}><span className="sr-only">Edit</span></th>
        </tr>
      </thead>
      <tbody>
        {trades.map((t) => (
          <React.Fragment key={t.id}>
            <tr className={cn(bodyRow, openId === t.id && "border-0")}>
              <td className={td}>
                <Link href={chartLink(t.symbol, t.caseId ?? undefined)} className={linkClass}>{t.symbol}</Link>
                {t.pattern && <span className="block text-xs text-[#737373] whitespace-nowrap">{formatPattern(t.pattern)}</span>}
              </td>
              <td className={`${td} whitespace-nowrap`}>
                {formatDay(t.entryDay)}
                {t.reason && <span className="block text-xs text-[#737373]">{reasons[t.reason]}</span>}
              </td>
              <td className={num}>{formatNumber(t.qty)}</td>
              <td className={num}>{formatPrice(t.entry)}</td>
              <td className={num}>
                {formatPrice(t.target)}
                <span className="block text-[#a3a3a3]">{formatPrice(t.stop)}</span>
                {t.stop !== t.firstStop && <span className="block text-xs text-amber-400">stop was {formatPrice(t.firstStop)}</span>}
              </td>
              <td className={num}>{formatPrice(t.exit ?? t.last)}</td>
              <td className={cn(num, toneOf(t.pnl))}>{formatRupees(t.pnl)}<span className="block text-xs">{formatSigned(t.r, 2)}R</span></td>
              <td className={`${td} text-right`}>
                <button onClick={() => setOpenId(openId === t.id ? null : t.id)} aria-expanded={openId === t.id} className="text-sm font-bold text-blue-500 hover:text-blue-400">
                  {t.exitDay ? "Notes" : "Edit"}<span className="sr-only"> {t.symbol}</span>
                </button>
              </td>
            </tr>
            {openId === t.id && (
              <tr className="border-b border-[#262626] last:border-0">
                <td colSpan={8} className="px-3 pb-5"><TradeEditor trade={t} onChanged={onChanged} onDone={() => { setOpenId(null); onChanged() }} /></td>
              </tr>
            )}
          </React.Fragment>
        ))}
      </tbody>
    </TableCard>
  )
}

function TradeEditor({ trade, onChanged, onDone }: { trade: JournalTrade; onChanged: () => void; onDone: () => void }) {
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)
  const isOpen = trade.exitDay === null
  const id = `trade-${trade.id}`

  async function send(method: "PATCH" | "DELETE", body?: object) {
    setIsSending(true)
    setProblem(null)
    try {
      await api(`/journal/${trade.id}`, method, body)
      onDone()
    } catch (error) {
      setProblem(messageOf(error))
      setIsSending(false)
    }
  }

  function savePlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const stop = Number(data.get("stop"))
    const target = Number(data.get("target"))
    // Only send prices that were really changed, so an edited note is not recorded as a change of plan.
    const hasNewPlan = isOpen && (roundPrice(trade.stop) !== roundPrice(stop) || roundPrice(trade.target) !== roundPrice(target))
    void send("PATCH", { notes: data.get("notes"), ...(hasNewPlan && { stop, target }) })
  }

  return (
    <div className="space-y-5">
      <form onSubmit={savePlan} className="space-y-3">
        {isOpen && (
          <div className="grid grid-cols-2 gap-3 max-w-md">
            <Field id={`${id}-stop`} label="Stop (₹)"><input id={`${id}-stop`} name="stop" type="number" step="any" min={0.05} required defaultValue={roundPrice(trade.stop)} className={inputClass} /></Field>
            <Field id={`${id}-target`} label="Target (₹)"><input id={`${id}-target`} name="target" type="number" step="any" min={0.05} required defaultValue={roundPrice(trade.target)} className={inputClass} /></Field>
          </div>
        )}
        <Field id={`${id}-notes`} label="Notes"><textarea id={`${id}-notes`} name="notes" rows={3} maxLength={2000} defaultValue={trade.notes} className={inputClass} /></Field>
        <button disabled={isSending} className={primaryButton}>Save changes</button>
      </form>
      <TradeNews trade={trade} onChanged={onChanged} />
      {isOpen && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void send("PATCH", { exitPrice: Number(new FormData(event.currentTarget).get("exitPrice")) })
          }}
          className="flex flex-wrap items-end gap-3"
        >
          <Field id={`${id}-exit`} label="Close now at (₹)"><input id={`${id}-exit`} name="exitPrice" type="number" step="any" min={0.05} required defaultValue={roundPrice(trade.last)} className={inputClass} /></Field>
          <button disabled={isSending} className={secondaryButton}>Close trade</button>
          <button type="button" disabled={isSending} onClick={() => { if (window.confirm(`Delete this ${trade.symbol} trade? Use this only for mistakes.`)) void send("DELETE") }} className={secondaryButton}>Delete</button>
        </form>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
    </div>
  )
}

/** What was known about the stock, and when. News can only be added, and only while the trade is open. */
function TradeNews({ trade, onChanged }: { trade: JournalTrade; onChanged: () => void }) {
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)
  const isOpen = trade.exitDay === null
  const id = `trade-${trade.id}-news`

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setIsSending(true)
    setProblem(null)
    try {
      await api(`/journal/${trade.id}/news`, "POST", { text: data.get("text"), link: data.get("link") || undefined })
      form.reset()
      onChanged()
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setIsSending(false)
    }
  }

  if (!isOpen && !trade.news.length) return null
  return (
    <div className="space-y-3">
      {trade.news.length > 0 && (
        <ul aria-label="News" className="space-y-2 text-sm text-[#a3a3a3]">
          {trade.news.map((n) => (
            <li key={n.at}>
              <span className="block text-xs text-[#737373]">{formatTime(n.at)}</span>
              {n.text}
              {n.link && <a href={n.link} target="_blank" rel="noopener noreferrer" className="ml-2 font-bold text-blue-500 hover:text-blue-400">Source<span className="sr-only"> (opens a new tab)</span></a>}
            </li>
          ))}
        </ul>
      )}
      {isOpen && (
        <form onSubmit={add} className="space-y-3">
          <Field id={id} label="Add news" hint="Saved with the time. It cannot be changed later."><textarea id={id} name="text" rows={2} required maxLength={1000} className={inputClass} /></Field>
          <Field id={`${id}-link`} label="Link (optional)"><input id={`${id}-link`} name="link" type="url" maxLength={1000} placeholder="https://" className={inputClass} /></Field>
          <button disabled={isSending} className={secondaryButton}>Save news</button>
        </form>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
    </div>
  )
}
