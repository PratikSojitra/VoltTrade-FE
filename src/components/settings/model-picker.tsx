"use client"

import React from "react"
import useSWR from "swr"
import { Field, inputClass } from "@/components/ui/form"
import { messageOf } from "@/lib/api"
import type { Provider } from "@/lib/types"

export interface ModelChoice {
  providerId?: number
  model: string
}

interface ModelPickerProps {
  id: string
  providers: Provider[]
  value: ModelChoice
  onChange: (value: ModelChoice) => void
}

/** The provider and model fields, side by side in the parent's grid. */
export function ModelPicker({ id, providers, value, onChange }: ModelPickerProps) {
  const providerId = value.providerId ?? providers[0]?.id
  const models = useSWR<string[]>(providerId ? `/ai/providers/${providerId}/models` : null, { revalidateOnFocus: false, shouldRetryOnError: false })
  return (
    <>
      <Field id={`${id}-provider`} label="AI provider">
        <select id={`${id}-provider`} value={providerId ?? ""} onChange={(e) => onChange({ providerId: Number(e.target.value), model: "" })} className={inputClass}>
          {providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </Field>
      <Field id={`${id}-model`} label="Model" hint={models.error ? messageOf(models.error) : "Pick from the list or type a model name."}>
        <input
          id={`${id}-model`} list={`${id}-models`} required maxLength={200} value={value.model} className={inputClass}
          placeholder={models.isLoading ? "Loading models" : "Choose a model"} onChange={(e) => onChange({ providerId, model: e.target.value })}
        />
        <datalist id={`${id}-models`}>{models.data?.map((m) => <option key={m} value={m} />)}</datalist>
      </Field>
    </>
  )
}
