"use client"

import React from "react"
import useSWR from "swr"
import { Field, FormMessage, inputClass, primaryButton, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import type { Provider, TestResult } from "@/lib/types"

/** As the backend does it: a tenth more than needed. */
const waitSeconds = (callsPerMinute: number) => ((60 / callsPerMinute) * 1.1).toFixed(1)

export function ProviderCard({ provider, onChanged }: { provider: Provider; onChanged: () => void }) {
  const models = useSWR<string[]>(`/ai/providers/${provider.id}/models`, { revalidateOnFocus: false, shouldRetryOnError: false })
  const [model, setModel] = React.useState("")
  const [isChangingKey, setIsChangingKey] = React.useState(false)
  const [busy, setBusy] = React.useState<"test" | "save" | null>(null)
  const [result, setResult] = React.useState<TestResult | null>(null)
  const [problem, setProblem] = React.useState<string | null>(null)
  const id = `provider-${provider.id}`

  async function run(kind: "test" | "save", action: () => Promise<void>) {
    setBusy(kind)
    setProblem(null)
    setResult(null)
    try {
      await action()
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setBusy(null)
    }
  }

  function saveKey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const apiKey = new FormData(event.currentTarget).get("apiKey")
    void run("save", async () => {
      await api(`/ai/providers/${provider.id}`, "PATCH", { apiKey })
      setIsChangingKey(false)
      onChanged()
      void models.mutate()
    })
  }

  function saveLimit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const limit = new FormData(event.currentTarget).get("callsPerMinute")
    void run("save", async () => {
      await api(`/ai/providers/${provider.id}`, "PATCH", { callsPerMinute: limit ? Number(limit) : null })
      onChanged()
    })
  }

  function remove() {
    if (!window.confirm(`Remove ${provider.name} and its saved key?`)) return
    void run("save", async () => {
      await api(`/ai/providers/${provider.id}`, "DELETE")
      onChanged()
    })
  }

  return (
    <li className="py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white">{provider.name}</h3>
          <p className="text-xs text-[#737373]">{provider.keyLast4 ? `Key ending in ${provider.keyLast4}` : "No key"}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setIsChangingKey(!isChangingKey)} className={secondaryButton}>Change key</button>
          <button onClick={remove} disabled={busy !== null} className={secondaryButton}>Remove</button>
        </div>
      </div>

      {isChangingKey && (
        <form onSubmit={saveKey} className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-xl">
          <div className="flex-1">
            <Field id={`${id}-key`} label="New API key">
              <input id={`${id}-key`} name="apiKey" type="password" autoComplete="off" required maxLength={500} className={inputClass} />
            </Field>
          </div>
          <button disabled={busy !== null} className={primaryButton}>Save key</button>
        </form>
      )}

      <form onSubmit={saveLimit} className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-xl">
        <div className="flex-1">
          <Field id={`${id}-limit`} label="Most calls a minute">
            <input id={`${id}-limit`} name="callsPerMinute" type="number" min={1} max={1000} step={1} defaultValue={provider.callsPerMinute} placeholder="No limit" className={inputClass} />
          </Field>
        </div>
        <button disabled={busy !== null} className={secondaryButton}>Save limit</button>
      </form>
      <p className="text-xs text-[#737373]">
        {provider.callsPerMinute
          ? `The bots wait ${waitSeconds(provider.callsPerMinute)} seconds between two calls.`
          : "Free plans often allow only 5 to 30 calls a minute. Your provider's website shows your limit. Enter it here, so the bots keep below it."}
      </p>

      {models.error ? (
        <FormMessage kind="error">{messageOf(models.error)}</FormMessage>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void run("test", async () => setResult(await api<TestResult>(`/ai/providers/${provider.id}/test`, "POST", { model })))
          }}
          className="flex flex-col sm:flex-row sm:items-end gap-3 max-w-xl"
        >
          <div className="flex-1">
            <Field id={`${id}-model`} label="Try a model">
              <input
                id={`${id}-model`} list={`${id}-models`} value={model} onChange={(e) => setModel(e.target.value)} required maxLength={200}
                placeholder={models.data ? `Choose from ${models.data.length} models` : "Loading models"} className={inputClass}
              />
              <datalist id={`${id}-models`}>{models.data?.map((m) => <option key={m} value={m} />)}</datalist>
            </Field>
          </div>
          <button disabled={busy !== null} className={primaryButton}>{busy === "test" ? "Asking" : "Test"}</button>
        </form>
      )}

      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      {result && !result.ok && <FormMessage kind="error">{result.message}</FormMessage>}
      {result?.ok && (
        <FormMessage kind="success">
          It works. On a made-up pattern it said {result.decision.action} ({Math.round(result.decision.confidence)}% sure): {result.decision.reason}
        </FormMessage>
      )}
    </li>
  )
}
