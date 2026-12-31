"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import { ModelPicker, type ModelChoice } from "@/components/settings/model-picker"
import { cardClass, Field, FormMessage, inputClass, primaryButton, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import { formatDay, formatNumber } from "@/lib/format"
import type { Account, Brain, Provider, TestResult } from "@/lib/types"

const brains: { id: Brain; name: string; detail: string }[] = [
  { id: "AI", name: "AI model", detail: "The AI you choose reads each pattern and decides. It uses your API key." },
  { id: "TRAINED", name: "Trained model", detail: "The app's own small model. It learns weekly from past patterns. Free." },
  { id: "EXTERNAL", name: "Chat agent", detail: "An AI chat, such as Claude Desktop, decides through the MCP server. No API key." },
  { id: "RULES", name: "Rules only", detail: "Takes every pattern. The baseline to beat. Free." },
]
const DAY_MS = 86_400_000

interface AccountFormProps {
  pricesThrough: string
  onCreated: (account: Account) => void
  onCancel: () => void
}

export function AccountForm({ pricesThrough, onCreated, onCancel }: AccountFormProps) {
  const back = (days: number) => new Date(Date.parse(pricesThrough) - days * DAY_MS).toISOString().slice(0, 10)
  const providers = useSWR<Provider[]>("/ai/providers")
  const [brain, setBrain] = React.useState<Brain>("AI")
  const [choice, setChoice] = React.useState<ModelChoice>({ model: "" })
  const providerId = choice.providerId ?? providers.data?.[0]?.id
  const model = choice.model
  const [isBlind, setIsBlind] = React.useState(true)
  const isOpenChat = brain === "EXTERNAL" && !isBlind
  const [startDay, setStartDay] = React.useState(() => back(91))
  const [step, setStep] = React.useState<string | null>(null)
  const [problem, setProblem] = React.useState<string | null>(null)
  const estimate = useSWR<{ patterns: number }>(startDay ? `/bot/estimate?startDay=${startDay}` : null)
  const needsProvider = brain === "AI" && providers.data?.length === 0

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const number = (name: string) => Number(form.get(name))
    setProblem(null)
    try {
      if (brain === "AI") {
        setStep("Testing the model")
        const test = await api<TestResult>(`/ai/providers/${providerId}/test`, "POST", { model })
        if (!test.ok) throw new Error(test.message)
      }
      setStep("Creating the bot")
      const account = await api<Account>("/bot/accounts", "POST", {
        name: form.get("name"),
        brain,
        ...(brain === "EXTERNAL" && { isBlind }),
        ...(!isOpenChat && { startDay }),
        startCash: number("startCash"),
        riskPct: number("riskPct"),
        maxOpen: number("maxOpen"),
        ...(brain === "AI" && { providerId, model, maxCalls: number("maxCalls") }),
      })
      onCreated(account)
    } catch (error) {
      setProblem(messageOf(error))
      setStep(null)
    }
  }

  return (
    <form onSubmit={submit} className={`${cardClass} space-y-5`}>
      <h2 className="text-lg font-bold text-white">New bot</h2>
      <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <legend className="text-xs font-bold text-[#737373] uppercase tracking-wider mb-2">Who decides?</legend>
        {brains.map((b) => (
          <label key={b.id} className="block cursor-pointer rounded-xl border border-[#262626] p-4 has-checked:border-blue-500 has-checked:bg-blue-600/10 has-focus-visible:ring-1 has-focus-visible:ring-blue-500">
            <input type="radio" name="brain" value={b.id} checked={brain === b.id} onChange={() => setBrain(b.id)} className="sr-only" />
            <span className="block text-sm font-bold text-white">{b.name}</span>
            <span className="block text-xs text-[#a3a3a3] mt-1">{b.detail}</span>
          </label>
        ))}
      </fieldset>

      {needsProvider ? (
        <p className="text-sm text-[#a3a3a3]">
          Add an API key first in <Link href="/settings" className="text-blue-500 hover:text-blue-400 font-bold">Settings</Link>.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field id="bot-name" label="Name">
              <input id="bot-name" name="name" required maxLength={60} placeholder={brain === "AI" ? "Gemini bot" : "My bot"} className={inputClass} />
            </Field>
            {brain === "EXTERNAL" && (
              <Field id="chatSees" label="The chat sees" hint={isBlind ? "The same as the AI models. It can practise on past days." : "Only new days. Update the prices in the evening and let the chat answer before 09:15, or the pattern is missed."}>
                <select id="chatSees" value={isBlind ? "blind" : "open"} onChange={(e) => setIsBlind(e.target.value === "blind")} className={inputClass}>
                  <option value="blind">Blind: no stock name, date, or price</option>
                  <option value="open">Open: everything, also news</option>
                </select>
              </Field>
            )}
            {!isOpenChat && (
              <Field id="startDay" label="Start from" hint={estimateText(brain, startDay, pricesThrough, estimate.data?.patterns)}>
                <input id="startDay" type="date" required min="2019-01-01" max={pricesThrough} value={startDay} onChange={(e) => setStartDay(e.target.value)} className={`${inputClass} scheme-dark`} />
                <span className="flex flex-wrap gap-3 pt-1">
                  {[["Today", 0], ["3 months back", 91], ["1 year back", 365]].map(([text, days]) => (
                    <button key={text} type="button" onClick={() => setStartDay(back(Number(days)))} className="text-xs font-bold text-blue-500 hover:text-blue-400">{text}</button>
                  ))}
                </span>
              </Field>
            )}
            {brain === "AI" && (
              <>
                <ModelPicker id="bot" providers={providers.data ?? []} value={choice} onChange={setChoice} />
                <Field id="maxCalls" label="Most AI calls" hint="The bot pauses at this number, to limit your cost.">
                  <input id="maxCalls" name="maxCalls" type="number" required min={1} max={5000} defaultValue={300} className={inputClass} />
                </Field>
              </>
            )}
            <Field id="startCash" label="Fake money (₹)"><input id="startCash" name="startCash" type="number" required min={10000} max={100000000} step={1000} defaultValue={1000000} className={inputClass} /></Field>
            <Field id="riskPct" label="Risk per trade (%)"><input id="riskPct" name="riskPct" type="number" required min={0.1} max={5} step={0.1} defaultValue={1} className={inputClass} /></Field>
            <Field id="maxOpen" label="Most open trades"><input id="maxOpen" name="maxOpen" type="number" required min={1} max={20} defaultValue={5} className={inputClass} /></Field>
          </div>
          <p className="text-xs text-[#737373]">To try another AI model, create another bot. Results stay separate and can be compared. A rules-only twin is added for comparison.</p>
        </>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      <div className="flex gap-2">
        <button disabled={step !== null || needsProvider} className={primaryButton}>{step ?? "Start bot"}</button>
        <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
      </div>
    </form>
  )
}

function estimateText(brain: Brain, startDay: string, pricesThrough: string, patterns?: number): string {
  if (startDay >= pricesThrough) return `Trades only new days after ${formatDay(pricesThrough)}.`
  const unit = brain === "AI" ? "AI calls" : brain === "EXTERNAL" ? "patterns to answer" : null
  const calls = unit && patterns !== undefined ? ` About ${formatNumber(patterns)} ${unit}.` : ""
  return `First practises on past prices, then goes on with new days.${calls}`
}
