"use client"

import React from "react"
import { Field, FormMessage, inputClass, primaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import type { Provider, ProviderKind } from "@/lib/types"

interface Preset {
  name: string
  kind: ProviderKind
  baseUrl?: string
  keyHint: string
}
const presets: Preset[] = [
  { name: "Gemini", kind: "OPENAI_COMPATIBLE", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/", keyHint: "Create a key in Google AI Studio." },
  { name: "Claude", kind: "ANTHROPIC", keyHint: "Create a key in the Claude Console." },
  { name: "OpenAI", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.openai.com/v1", keyHint: "Create a key on the OpenAI platform." },
  { name: "Groq", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.groq.com/openai/v1", keyHint: "Create a key in the Groq console." },
  { name: "Cerebras", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.cerebras.ai/v1", keyHint: "Create a key in the Cerebras console." },
  { name: "Ollama", kind: "OPENAI_COMPATIBLE", baseUrl: "http://localhost:11434/v1", keyHint: "Free, runs on this PC, and needs no key. Start Ollama first." },
  { name: "Custom", kind: "OPENAI_COMPATIBLE", keyHint: "Any service with an OpenAI-style API." },
]

export function ProviderForm({ onAdded }: { onAdded: (provider: Provider) => void }) {
  const [preset, setPreset] = React.useState(presets[0])
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)
  const isCustom = preset.name === "Custom"

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setIsSending(true)
    setProblem(null)
    try {
      const provider = await api<Provider>("/ai/providers", "POST", {
        name: isCustom ? data.get("name") : preset.name,
        kind: preset.kind,
        baseUrl: isCustom ? data.get("baseUrl") : preset.baseUrl,
        apiKey: data.get("apiKey") || undefined,
      })
      form.reset()
      onAdded(provider)
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 max-w-xl">
      <Field id="preset" label="AI provider">
        <select id="preset" value={preset.name} onChange={(e) => setPreset(presets.find((p) => p.name === e.target.value)!)} className={inputClass}>
          {presets.map((p) => <option key={p.name}>{p.name}</option>)}
        </select>
      </Field>
      {isCustom && (
        <>
          <Field id="name" label="Name"><input id="name" name="name" required maxLength={40} className={inputClass} /></Field>
          <Field id="baseUrl" label="Base URL"><input id="baseUrl" name="baseUrl" type="url" required placeholder="https://" className={inputClass} /></Field>
        </>
      )}
      <Field id="apiKey" label="API key" hint={preset.keyHint}>
        <input id="apiKey" name="apiKey" type="password" autoComplete="off" required={!isCustom && preset.name !== "Ollama"} maxLength={500} className={inputClass} />
      </Field>
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      <button disabled={isSending} className={primaryButton}>Save provider</button>
    </form>
  )
}
