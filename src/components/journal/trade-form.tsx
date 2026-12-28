"use client"

import React from "react"
import { cardClass, Field, FormMessage, inputClass, primaryButton, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import { formatPattern, formatRupees, roundPrice } from "@/lib/format"
import type { Pattern, Stock } from "@/lib/types"

interface TradeFormProps {
  stocks: Stock[]
  symbol?: string
  pattern?: Pattern
  onSaved: () => void
  onCancel: () => void
}

export function TradeForm({ stocks, symbol: firstSymbol = "", pattern, onSaved, onCancel }: TradeFormProps) {
  const closeOf = (s: string) => stocks.find((x) => x.symbol === s)?.close
  const firstClose = closeOf(firstSymbol)
  const [symbol, setSymbol] = React.useState(firstSymbol)
  const [entry, setEntry] = React.useState(firstClose ? roundPrice(firstClose) : "")
  const [stop, setStop] = React.useState(pattern ? roundPrice(pattern.stop) : "")
  const [target, setTarget] = React.useState(pattern ? roundPrice(pattern.target) : "")
  const [qty, setQty] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)
  const [e, s, t, q] = [entry, stop, target, qty].map(Number)
  const risk = e - s
  const isPlan = e > 0 && s > 0 && risk > 0 && t > e

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setIsSending(true)
    setProblem(null)
    try {
      await api("/journal", "POST", {
        symbol, qty: q, entry: e, stop: s, target: t, notes,
        ...(pattern && pattern.symbol === symbol && { caseId: pattern.id }),
      })
      onSaved()
    } catch (error) {
      setProblem(messageOf(error)) // what was typed stays
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-4`}>
      <div>
        <h2 className="text-lg font-bold text-white">Log a paper trade</h2>
        <p className="text-sm text-[#a3a3a3] mt-1">
          {pattern && pattern.symbol === symbol && `From the ${formatPattern(pattern.pattern)} pattern. `}
          Fake money. It closes by itself when a later daily candle reaches your stop or target.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field id="trade-symbol" label="Stock">
          <select
            id="trade-symbol" required value={symbol} className={inputClass}
            onChange={(event) => {
              setSymbol(event.target.value)
              const close = closeOf(event.target.value)
              if (close) setEntry(roundPrice(close))
            }}
          >
            <option value="" disabled>Choose a stock</option>
            {stocks.map((x) => <option key={x.symbol}>{x.symbol}</option>)}
          </select>
        </Field>
        <Field id="trade-entry" label="Entry price (₹)">
          <input id="trade-entry" type="number" required min={0.05} step="any" value={entry} onChange={(event) => setEntry(event.target.value)} className={inputClass} />
        </Field>
        <Field id="trade-qty" label="Quantity">
          <input id="trade-qty" type="number" required min={1} step={1} value={qty} onChange={(event) => setQty(event.target.value)} className={inputClass} />
        </Field>
        <Field id="trade-stop" label="Stop (₹)">
          <input id="trade-stop" type="number" required min={0.05} step="any" value={stop} onChange={(event) => setStop(event.target.value)} className={inputClass} />
        </Field>
        <Field id="trade-target" label="Target (₹)">
          <input id="trade-target" type="number" required min={0.05} step="any" value={target} onChange={(event) => setTarget(event.target.value)} className={inputClass} />
        </Field>
      </div>
      <Field id="trade-notes" label="Why this trade?">
        <textarea id="trade-notes" rows={2} maxLength={2000} value={notes} onChange={(event) => setNotes(event.target.value)} className={inputClass} />
      </Field>
      {isPlan ? (
        <p className="text-sm text-[#a3a3a3]">
          Reward is <strong className="text-white">{((t - e) / risk).toFixed(1)} times</strong> the risk.
          {q > 0
            ? <> You risk <strong className="text-white">{formatRupees(q * risk)}</strong> to make {formatRupees(q * (t - e))}, using {formatRupees(q * e)}.</>
            : <> To risk ₹10,000, buy {Math.max(1, Math.floor(10_000 / risk))} shares.</>}
        </p>
      ) : (
        s > 0 && t > 0 && e > 0 && <p className="text-sm text-amber-400">The stop must be below the entry, and the target above it.</p>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      <div className="flex gap-2">
        <button disabled={isSending} className={primaryButton}>Save paper trade</button>
        <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
      </div>
    </form>
  )
}
