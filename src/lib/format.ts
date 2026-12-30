const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })
const price = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 })
const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
const time = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })

export const formatRupees = (n: number) => rupees.format(n)
export const formatPrice = (n: number) => price.format(n)
export const formatNumber = (n: number) => whole.format(n)
export const formatDay = (day: string) => date.format(new Date(`${day}T00:00:00Z`))
/** A moment, in Indian time. */
export const formatTime = (at: string) => time.format(new Date(at))
export const formatSigned = (n: number, digits = 1) => `${n > 0 ? "+" : ""}${n.toFixed(digits)}`
export const formatPattern = (p: string) =>
  ({ BULL_FLAG: "Bull Flag", DOUBLE_BOTTOM: "Double Bottom", CUP_HANDLE: "Cup & Handle", BREAKOUT_CONSOLIDATION: "Breakout Consolidation" })[p] ?? p

/** Green for gains, red for losses, gray for nothing. */
export const toneOf = (n: number) => (n > 0 ? "text-emerald-500" : n < 0 ? "text-rose-500" : "text-[#a3a3a3]")

export const patternNames = ["BULL_FLAG", "DOUBLE_BOTTOM", "CUP_HANDLE", "BREAKOUT_CONSOLIDATION"]

export const statusNames = {
  WAITING: "New",
  ACTIVE: "Active",
  TARGET: "Target reached",
  STOP: "Stop hit",
  TIMEOUT: "Time limit",
  NOT_ENTERED: "Not entered",
}
export const statusTone = {
  WAITING: "text-blue-500",
  ACTIVE: "text-blue-500",
  TARGET: "text-emerald-500",
  STOP: "text-rose-500",
  TIMEOUT: "text-[#a3a3a3]",
  NOT_ENTERED: "text-[#737373]",
}

export const chartLink = (symbol: string, patternId?: string) =>
  `/chart?${new URLSearchParams({ symbol, ...(patternId && { pattern: patternId }) })}`

export const journalLink = (symbol: string, patternId?: string) =>
  `/journal?${new URLSearchParams({ symbol, ...(patternId && { pattern: patternId }) })}`
/** Rounded for typing into a form. */
export const roundPrice = (n: number) => String(Math.round(n * 100) / 100)
