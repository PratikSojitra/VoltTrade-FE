import React from "react"

export const inputClass =
  "w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 px-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium disabled:opacity-50"
export const primaryButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
export const secondaryButton =
  "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#171717] border border-[#262626] text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
export const cardClass = "bg-[#171717] border border-[#262626] rounded-xl p-5"

interface FieldProps {
  id: string
  label: string
  hint?: string
  children: React.ReactNode
}

export function Field({ id, label, hint, children }: FieldProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs font-bold text-[#737373] uppercase tracking-wider">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-[#737373]">{hint}</p>}
    </div>
  )
}

export function FormMessage({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`text-sm font-medium ${kind === "error" ? "text-rose-500" : "text-emerald-500"}`}>
      {children}
    </p>
  )
}
