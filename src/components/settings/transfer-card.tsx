"use client"

import React from "react"
import useSWR from "swr"
import { Download } from "lucide-react"
import { cardClass, Field, FormMessage, inputClass, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import { formatTime } from "@/lib/format"
import type { Transfer } from "@/lib/types"

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Moves everything but the login and the keys to another PC. */
export function TransferCard() {
  const { data, mutate } = useSWR<Transfer>("/transfer")
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)

  async function run(action: () => Promise<unknown>) {
    setIsSending(true)
    setProblem(null)
    try {
      await action()
    } catch (error) {
      setProblem(messageOf(error))
    } finally {
      setIsSending(false)
      void mutate()
    }
  }

  function load(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = "" // so the same file can be chosen again
    if (!file || !window.confirm("Replace all bots, journal trades, and training data on this PC with the ones in this file? The old data is kept in a backup folder.")) return
    void run(() => api("/transfer/import", "POST", file))
  }

  return (
    <section className={`${cardClass} space-y-4`}>
      <div>
        <h2 className="text-lg font-bold text-white">Move to another PC</h2>
        <p className="text-sm text-[#a3a3a3] mt-1">
          Save one file here, take it to the other PC, and load it there. It holds your bots, journal, training data, and prices, but no password and no AI key. Keep it private. Afterwards, use only one of the two PCs, or their histories grow apart.
        </p>
      </div>
      <a href="/api/transfer/export" download className={secondaryButton}>
        <Download aria-hidden className="w-4 h-4" />
        Save my data
      </a>
      {data?.pending ? (
        <div className="space-y-3">
          <p role="status" className="text-sm text-amber-400">
            Ready to load: {count(data.pending.bots, "bot")} and {count(data.pending.journalTrades, "journal trade")}, saved on {formatTime(data.pending.at)}. Close the VoltTrade window and start it again. Anything you do here before that is lost.
          </p>
          <button disabled={isSending} onClick={() => run(() => api("/transfer/import", "DELETE"))} className={secondaryButton}>Cancel loading</button>
        </div>
      ) : (
        <div className="max-w-xl">
          <Field id="transfer-file" label="Load data from another PC">
            <input id="transfer-file" type="file" accept=".gz" disabled={isSending} onChange={load} className={inputClass} />
          </Field>
        </div>
      )}
      {problem && <FormMessage kind="error">{problem}</FormMessage>}
    </section>
  )
}
