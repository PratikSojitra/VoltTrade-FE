"use client"

import React from "react"
import { cardClass, Field, FormMessage, inputClass, primaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import { formatPattern, patternNames } from "@/lib/format"
import type { Backtest } from "@/lib/types"

export function BacktestForm({ lastDay, onDone }: { lastDay: string; onDone: (result: Backtest) => void }) {
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isRunning, setIsRunning] = React.useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const number = (name: string) => Number(form.get(name))
    setIsRunning(true)
    setProblem(null)
    try {
      onDone(await api<Backtest>("/backtests", "POST", {
        from: form.get("from"), to: form.get("to"),
        minScore: number("minScore"), holdBars: number("holdBars"), costPct: number("costPct"),
        ...(form.get("pattern") && { pattern: form.get("pattern") }),
      }))
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-4`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field id="bt-pattern" label="Pattern">
          <select id="bt-pattern" name="pattern" className={inputClass}>
            <option value="">All patterns</option>
            {patternNames.map((id) => <option key={id} value={id}>{formatPattern(id)}</option>)}
          </select>
        </Field>
        <Field id="bt-from" label="From"><input id="bt-from" name="from" type="date" required min="2017-01-02" max={lastDay} defaultValue="2017-01-02" className={`${inputClass} scheme-dark`} /></Field>
        <Field id="bt-to" label="To"><input id="bt-to" name="to" type="date" required min="2017-01-02" max={lastDay} defaultValue={lastDay} className={`${inputClass} scheme-dark`} /></Field>
        <Field id="bt-score" label="Match score at least"><input id="bt-score" name="minScore" type="number" required min={55} max={100} defaultValue={55} className={inputClass} /></Field>
        <Field id="bt-hold" label="Most days held"><input id="bt-hold" name="holdBars" type="number" required min={1} max={120} defaultValue={20} className={inputClass} /></Field>
        <Field id="bt-cost" label="Cost per trade (%)"><input id="bt-cost" name="costPct" type="number" required min={0} max={5} step={0.01} defaultValue={0.25} className={inputClass} /></Field>
      </div>
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      <button disabled={isRunning} className={primaryButton}>{isRunning ? "Testing 50 stocks" : "Run backtest"}</button>
    </form>
  )
}
