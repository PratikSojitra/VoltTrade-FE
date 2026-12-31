"use client"

import React, { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR, { useSWRConfig } from "swr"
import { Plus } from "lucide-react"
import { AiComparison } from "@/components/bot/ai-comparison"
import { AccountDetail } from "@/components/bot/account-detail"
import { AccountForm } from "@/components/bot/account-form"
import { AccountsTable } from "@/components/bot/accounts-table"
import { cardClass, FormMessage, primaryButton } from "@/components/ui/form"
import { PageHeader } from "@/components/ui/page-header"
import { StateMessage } from "@/components/ui/state-message"
import { api, messageOf } from "@/lib/api"
import type { Account, Status } from "@/lib/types"

const isWorking = (accounts?: Account[]) => accounts?.some((a) => a.isActive && a.daysLeft > 0 && !a.note) ?? false
const isAskingChat = (accounts?: Account[]) => accounts?.some((a) => a.blockedBy === "WAITING_FOR_ANSWER") ?? false

function BotContent() {
  const router = useRouter()
  const wanted = Number(useSearchParams().get("account"))
  const status = useSWR<Status>("/status")
  const { data, error, mutate } = useSWR<Account[]>("/bot/accounts", { refreshInterval: (latest?: Account[]) => (isWorking(latest) ? 2000 : isAskingChat(latest) ? 5000 : 15_000) })
  const { mutate: mutateAny } = useSWRConfig()
  const [isCreating, setIsCreating] = React.useState(false)
  const [problem, setProblem] = React.useState<string | null>(null)
  const selected = data?.find((a) => a.id === wanted) ?? data?.findLast((a) => a.brain !== "RULES") ?? data?.[0]
  const twin = selected && data?.find((a) => a.brain === "RULES" && a.id !== selected.id && a.startDay === selected.startDay && a.startCash === selected.startCash && a.riskPct === selected.riskPct && a.maxOpen === selected.maxOpen)
  const select = (id: number) => router.replace(`/bot?account=${id}`, { scroll: false })

  // The details are asked for less often once the bots are done, so fetch them again at every step the list shows.
  const progress = data?.map((a) => `${a.id}:${a.upTo}:${a.daysLeft}:${a.callsUsed}:${a.isActive}:${a.blockedBy}:${a.note}`).join()
  React.useEffect(() => {
    if (progress) void mutateAny((key) => typeof key === "string" && (key.startsWith("/bot/accounts/") || key === "/bot/compare"))
  }, [progress, mutateAny])

  async function change(action: () => Promise<unknown>) {
    setProblem(null)
    try {
      await action()
    } catch (error) {
      setProblem(messageOf(error))
    }
    void mutate()
  }

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto">
      <PageHeader
        title="Paper bot"
        subtitle="Fake money only. VoltTrade never places real orders."
        actions={!isCreating && <button onClick={() => setIsCreating(true)} disabled={!status.data?.pricesThrough} className={primaryButton}><Plus aria-hidden className="w-4 h-4" />New bot</button>}
      />
      {isCreating && status.data?.pricesThrough && (
        <AccountForm
          pricesThrough={status.data.pricesThrough}
          onCancel={() => setIsCreating(false)}
          onCreated={(account) => { setIsCreating(false); void mutate(); select(account.id) }}
        />
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
      {error && !data ? (
        <div className={cardClass}><StateMessage kind="error" title="Could not load the bots" detail={messageOf(error)} onRetry={() => mutate()} /></div>
      ) : !data ? (
        <div className={cardClass}><StateMessage kind="loading" title="Loading" /></div>
      ) : data.length === 0 ? (
        !isCreating && <div className={cardClass}><StateMessage kind="empty" title="No bots yet" detail="Create one. It can practise on past prices right away." /></div>
      ) : (
        <>
          <AccountsTable
            accounts={data}
            selected={selected?.id}
            onSelect={select}
            onToggle={(a) => change(() => api(`/bot/accounts/${a.id}`, "PATCH", { isActive: !a.isActive }))}
            onDelete={(a) => {
              if (window.confirm(`Delete "${a.name}" and its paper trades? Its decisions stay in the training file.`))
                void change(() => api(`/bot/accounts/${a.id}`, "DELETE"))
            }}
          />
          {selected && <AccountDetail key={selected.id} account={selected} twin={twin} refresh={isWorking(data) ? 3000 : 30_000} onMoreCalls={(maxCalls) => change(() => api(`/bot/accounts/${selected.id}`, "PATCH", { maxCalls, isActive: true }))} />}
          <AiComparison refresh={isWorking(data) ? 5000 : 60_000} />
        </>
      )}
    </div>
  )
}

export default function BotPage() {
  return (
    <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
      <BotContent />
    </Suspense>
  )
}
