"use client"

import React from "react"
import useSWR from "swr"
import { Download } from "lucide-react"
import { ProviderCard } from "@/components/settings/provider-card"
import { ProviderForm } from "@/components/settings/provider-form"
import { TransferCard } from "@/components/settings/transfer-card"
import { cardClass, secondaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { formatDay } from "@/lib/format"
import type { Provider, Status } from "@/lib/types"

export default function SettingsPage() {
  const { data, error, mutate } = useSWR<Provider[]>("/ai/providers")
  const status = useSWR<Status>("/status")

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader title="Settings" subtitle="Choose which AI your bots can use." />

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white">Your AI providers</h2>
        {error && !data ? (
          <StateMessage kind="error" title="Could not load the providers" detail={messageOf(error)} onRetry={() => mutate()} />
        ) : !data ? (
          <StateMessage kind="loading" title="Loading" />
        ) : data.length === 0 ? (
          <StateMessage kind="empty" title="No AI provider yet" detail="Add one below. Gemini is a good start." />
        ) : (
          <ul className="divide-y divide-[#262626]">
            {data.map((provider) => <ProviderCard key={provider.id} provider={provider} onChanged={() => void mutate()} />)}
          </ul>
        )}
      </section>

      <section className={`${cardClass} space-y-4`}>
        <div>
          <h2 className="text-lg font-bold text-white">Add a provider</h2>
          <p className="text-sm text-[#a3a3a3] mt-1">
            Your key is encrypted and saved on this PC. The AI gets rescaled chart numbers, never the stock name or date. Your provider bills API use separately from any chat subscription.
          </p>
        </div>
        <ProviderForm onAdded={() => void mutate()} />
      </section>

      <section className={`${cardClass} space-y-4`}>
        <div>
          <h2 className="text-lg font-bold text-white">Training file</h2>
          <p className="text-sm text-[#a3a3a3] mt-1">
            One file holds every pattern, result, decision, and trained model. Any AI you switch to learns from it. Download it to keep a backup or to use it elsewhere.
          </p>
        </div>
        <a href="/api/training/export" download className={secondaryButton}>
          <Download aria-hidden className="w-4 h-4" />
          Download training file
        </a>
        <p className="text-xs text-[#737373]">
          {status.data?.lastBackup ? `Last daily backup: ${formatDay(status.data.lastBackup)}. ` : ""}Backups of the last 14 days are in the backend&apos;s data/backups folder, on this same disk. Copy them elsewhere to be safe.
        </p>
      </section>

      <TransferCard />
    </div>
  )
}
