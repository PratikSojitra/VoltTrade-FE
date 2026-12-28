import React from "react"
import { CircleAlert, Inbox, LoaderCircle } from "lucide-react"

interface StateMessageProps {
  kind: "loading" | "empty" | "error"
  title: string
  detail?: string
  onRetry?: () => void
}

const icons = { loading: LoaderCircle, empty: Inbox, error: CircleAlert }

export function StateMessage({ kind, title, detail, onRetry }: StateMessageProps) {
  const Icon = icons[kind]
  return (
    <div role={kind === "error" ? "alert" : "status"} className="flex flex-col items-center text-center gap-2 py-10 px-6">
      <Icon aria-hidden className={`w-6 h-6 ${kind === "error" ? "text-rose-500" : "text-[#737373]"} ${kind === "loading" ? "animate-spin" : ""}`} />
      <p className="text-sm font-medium text-white">{title}</p>
      {detail && <p className="text-sm text-[#a3a3a3] max-w-md">{detail}</p>}
      {onRetry && (
        <button onClick={onRetry} className="text-sm font-bold text-blue-500 hover:text-blue-400 mt-1">
          Try again
        </button>
      )}
    </div>
  )
}
