"use client"

import React, { Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import useSWR, { useSWRConfig } from "swr"
import { ArrowRight, Lock, TrendingUp, User } from "lucide-react"
import { FormMessage } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { api, fetcher, messageOf } from "@/lib/api"

const fieldClass =
  "w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium"
const iconClass = "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-blue-500 transition-colors"

/** Only pages of this app. "//example.com" would leave it. */
const safeNext = (next: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : "/")

function LoginForm() {
  const router = useRouter()
  const next = safeNext(useSearchParams().get("next"))
  const { mutate } = useSWRConfig()
  const { data, error, mutate: retry } = useSWR<{ hasOwner: boolean }>("/auth/state", fetcher)
  const [problem, setProblem] = React.useState<string | null>(null)
  const [isSending, setIsSending] = React.useState(false)

  if (error) return <StateMessage kind="error" title="Could not reach VoltTrade" detail={messageOf(error)} onRetry={() => retry()} />
  if (!data) return <StateMessage kind="loading" title="Loading" />
  const isNew = !data.hasOwner

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get("password"))
    if (isNew && password !== form.get("repeat")) return setProblem("The two passwords are different.")
    setIsSending(true)
    setProblem(null)
    try {
      const me = await api(isNew ? "/auth/setup" : "/auth/login", "POST", { username: form.get("username"), password })
      await mutate("/auth/me", me, { revalidate: false }) // replaces the remembered "logged out" answer
      router.replace(next)
    } catch (error) {
      setProblem(messageOf(error))
      setIsSending(false)
    }
  }

  return (
    <>
      <div className="flex flex-col items-center mb-8">
        <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center mb-4 shadow-lg shadow-blue-900/20">
          <TrendingUp aria-hidden className="text-white w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">{isNew ? "Create your login" : "Welcome to VoltTrade"}</h1>
        <p className="text-[#a3a3a3] text-sm mt-2 text-center">
          {isNew ? "One login for you, saved only on this PC." : "Log in to your trading terminal."}
        </p>
      </div>

      <form onSubmit={submit} className="space-y-4 bg-[#171717] border border-[#262626] p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <label htmlFor="username" className="text-xs font-bold text-[#737373] uppercase tracking-wider">Username</label>
          <div className="relative group">
            <User aria-hidden className={iconClass} />
            <input id="username" name="username" required maxLength={60} autoComplete="username" autoFocus className={fieldClass} />
          </div>
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="text-xs font-bold text-[#737373] uppercase tracking-wider">Password</label>
          <div className="relative group">
            <Lock aria-hidden className={iconClass} />
            <input
              id="password" name="password" type="password" required minLength={isNew ? 12 : 1} maxLength={200}
              autoComplete={isNew ? "new-password" : "current-password"} className={fieldClass}
            />
          </div>
          {isNew && <p className="text-xs text-[#737373]">At least 12 characters.</p>}
        </div>
        {isNew && (
          <div className="space-y-1">
            <label htmlFor="repeat" className="text-xs font-bold text-[#737373] uppercase tracking-wider">Repeat password</label>
            <div className="relative group">
              <Lock aria-hidden className={iconClass} />
              <input id="repeat" name="repeat" type="password" required maxLength={200} autoComplete="new-password" className={fieldClass} />
            </div>
          </div>
        )}
        {problem && <FormMessage kind="error">{problem}</FormMessage>}
        <button
          disabled={isSending}
          className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-blue-900/20 mt-6 disabled:opacity-50"
        >
          {isNew ? "Create login" : "Log in"}
          <ArrowRight aria-hidden className="w-4 h-4" />
        </button>
      </form>
    </>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0a0a0a] relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="w-full max-w-md p-8 relative z-10">
        <Suspense fallback={<StateMessage kind="loading" title="Loading" />}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  )
}
