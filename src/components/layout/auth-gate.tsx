"use client"

import React from "react"
import { usePathname, useRouter } from "next/navigation"
import useSWR, { SWRConfig, useSWRConfig } from "swr"
import { StateMessage } from "@/components/ui/state-message"
import { ApiError, fetcher, messageOf } from "@/lib/api"

function Gate({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data, error, mutate } = useSWR<{ username: string }>("/auth/me", fetcher, { shouldRetryOnError: false })
  const isLoggedOut = error instanceof ApiError && error.status === 401

  React.useEffect(() => {
    if (isLoggedOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [isLoggedOut, pathname, router])

  // Checked before `data`: after a session ends, SWR still holds the old answer.
  if (error && !isLoggedOut && !data)
    return <Centered><StateMessage kind="error" title="Could not reach VoltTrade" detail={messageOf(error)} onRetry={() => mutate()} /></Centered>
  if (isLoggedOut || !data) return <Centered><StateMessage kind="loading" title="Loading" /></Centered>
  return children
}

const Centered = ({ children }: { children: React.ReactNode }) => (
  <div className="flex h-full w-full items-center justify-center">{children}</div>
)

/** Shows nothing private until the login is confirmed. Any later 401 also leads back to the login page. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { mutate } = useSWRConfig()
  return (
    <SWRConfig
      value={{
        fetcher,
        onError: (error, key) => {
          if (error instanceof ApiError && error.status === 401 && key !== "/auth/me") void mutate("/auth/me")
        },
        onErrorRetry: (error, _key, _config, revalidate, { retryCount }) => {
          if (error instanceof ApiError && error.status > 0 && error.status < 500) return
          if (retryCount < 20) setTimeout(() => revalidate({ retryCount }), 5000)
        },
      }}
    >
      <Gate>{children}</Gate>
    </SWRConfig>
  )
}
