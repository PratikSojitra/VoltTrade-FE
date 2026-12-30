"use client"

import React from "react"
import { useSWRConfig } from "swr"
import { BrokerCheck } from "@/components/dashboard/broker-check"
import { cardClass, Field, FormMessage, inputClass, primaryButton, secondaryButton } from "@/components/ui/form"
import { api, messageOf } from "@/lib/api"
import type { Status } from "@/lib/types"

export function BrokerConnect({ status }: { status: Status }) {
  const { mutate } = useSWRConfig()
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
      void mutate("/status")
    }
  }

  function connect(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    form.reset() // the PIN and code never stay on screen
    void run(() => api("/broker/session", "POST", { pin: data.get("pin"), totp: data.get("totp") }))
  }

  return (
    <section className={`${cardClass} space-y-4`}>
      <div>
        <h2 className="text-lg font-bold text-white">Angel One prices</h2>
        <p className="text-sm text-[#a3a3a3] mt-1">
          {status.broker.connected
            ? "Connected until midnight. New daily prices load at 6:30 PM."
            : "The bots need new daily prices to go on trading. Connect once a day, after 6 PM."}
        </p>
      </div>
      {!status.broker.configured ? (
        <p className="text-sm text-[#a3a3a3]">
          Not set up yet. Add your Angel One API key and client code to the backend&apos;s <code className="text-white">.env</code> file. The steps are in its README.
        </p>
      ) : status.broker.connected ? (
        <div className="flex flex-wrap gap-2">
          <button disabled={isSending || status.progress !== null} onClick={() => run(() => api("/sync", "POST"))} className={primaryButton}>Update prices now</button>
          <button disabled={isSending} onClick={() => run(() => api("/broker/session", "DELETE"))} className={secondaryButton}>Disconnect</button>
        </div>
      ) : (
        <form onSubmit={connect} className="flex flex-col sm:flex-row sm:items-end gap-3">
          <Field id="pin" label="PIN">
            <input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="off" required pattern="[0-9]{4,6}" className={inputClass} />
          </Field>
          <Field id="totp" label="6-digit code">
            <input id="totp" name="totp" inputMode="numeric" autoComplete="one-time-code" required pattern="[0-9]{6}" className={inputClass} />
          </Field>
          <button disabled={isSending} className={primaryButton}>{isSending ? "Connecting" : "Connect"}</button>
        </form>
      )}
      {!status.broker.connected && status.broker.configured && (
        <p className="text-xs text-[#737373]">Used once to connect. VoltTrade does not save your PIN, and cannot place real orders.</p>
      )}
      {(problem ?? status.problem) && <FormMessage kind="error">{problem ?? status.problem}</FormMessage>}
      <BrokerCheck isConnected={status.broker.connected} />
    </section>
  )
}
