export interface Status {
  broker: { configured: boolean; connected: boolean }
  pricesThrough: string | null
  stocks: number
  progress: string | null
  problem: string | null
  warnings: string[]
  lastBackup: string | null
  training: { patterns: number; finished: number; decisions: number }
}

/** Data from another PC, waiting for the next start. */
export interface Transfer {
  pending: { at: string; bots: number; journalTrades: number } | null
}

export type ProviderKind = "ANTHROPIC" | "OPENAI_COMPATIBLE"
export interface Provider {
  id: number
  name: string
  kind: ProviderKind
  baseUrl?: string
  keyLast4?: string
  callsPerMinute?: number
}
export type TestResult =
  | { ok: true; decision: { action: "TAKE" | "SKIP"; confidence: number; reason: string }; tokensIn: number; tokensOut: number }
  | { ok: false; kind: string; message: string }

export interface Metrics {
  trades: number
  winRate: number
  avgR: number
  margin: number
  maxFallR: number
}
/** EXTERNAL is an AI chat that answers through the MCP server. */
export type Brain = "RULES" | "TRAINED" | "AI" | "EXTERNAL"
/** Why a bot waits at a pattern it has not judged yet. */
export type BlockedStatus = "ERROR" | "RATE_LIMITED" | "DAILY_CAP_REACHED" | "CALL_LIMIT_REACHED" | "WAITING_FOR_ANSWER"
export interface Account {
  id: number
  name: string
  brain: Brain
  /** A chat that is told neither the stock nor the day. */
  isBlind: boolean
  provider: string | null
  model: string | null
  startCash: number
  riskPct: number
  maxOpen: number
  startDay: string
  liveFrom: string
  upTo: string
  daysLeft: number
  isActive: boolean
  isRunning: boolean
  note: string | null
  blockedBy: BlockedStatus | null
  callsUsed: number
  maxCalls: number
  value: number
  returnPct: number
  worstFallPct: number
  holdReturnPct: number
  openTrades: number
  closed: Metrics
  choices: { take: Metrics; skip: Metrics; errors: number; tokens: number }
}
export interface Trade {
  caseId: string
  symbol: string
  pattern: string
  entryDay: string
  entry: number
  stop: number
  target: number
  qty: number
  exitDay: string | null
  exit: number | null
  reason: "STOP" | "TARGET" | "TIMEOUT" | null
  last: number | null
  pnl: number
  r: number
}
export interface Decision {
  caseId: string
  day: string
  symbol: string
  pattern: string
  action: "TAKE" | "SKIP" | "ERROR" | BlockedStatus
  confidence: number | null
  reason: string
  outcome: string | null
  resultR: number | null
}
export interface AccountDetail extends Account {
  values: { day: string; value: number }[]
  hold: { day: string; value: number }[]
  trades: Trade[]
  decisions: Decision[]
  check: { trades: number; problems: string[] }
  training: {
    inUse: string | null
    trainedOn: number
    waiting: number
    history: { day: string; modelId: string; promoted: boolean; inUse: Metrics; candidate: Metrics }[]
  } | null
}

/** The last day with prices. */
export interface DaySummary {
  day: string
  isBehind: boolean
  patterns: { id: string; symbol: string; pattern: string; matchScore: number }[]
  opened: { who: string; symbol: string }[]
  closed: { who: string; symbol: string; reason: "STOP" | "TARGET" | "TIMEOUT" | "MANUAL"; pnl: number; r: number }[]
  stopped: { id: number; name: string; note: string }[]
}

export interface Stock {
  symbol: string
  name: string
  day: string
  close: number
  change: number
  changePct: number
  isWatched: boolean
}
export interface Candle {
  day: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}
export type Timeframe = "5m" | "15m" | "1h"
export interface Intraday {
  /** `time` is the start of the candle, in seconds since 1970. */
  candles: (Omit<Candle, "day"> & { time: number })[]
  from: string | null
  through: string | null
  hasOlder: boolean
}
export type CheckStatus = "OK" | "LOOK" | "WRONG" | "SKIPPED"
export interface BrokerCheckState {
  progress: string | null
  result: { at: string; checks: { id: string; title: string; status: CheckStatus; detail: string }[] } | null
}
export type PatternStatus = "WAITING" | "ACTIVE" | "TARGET" | "STOP" | "TIMEOUT" | "NOT_ENTERED"
export interface Pattern {
  id: string
  symbol: string
  pattern: string
  day: string
  matchScore: number
  level: number
  stop: number
  target: number
  status: PatternStatus
  endDay: string | null
  r: number | null
}
export interface PatternShape extends Pattern {
  startDay: string
  points: { label: string; day: string; price: number }[]
}

export interface JournalTrade {
  id: number
  symbol: string
  caseId: string | null
  pattern: string | null
  entryDay: string
  qty: number
  entry: number
  stop: number
  firstStop: number
  target: number
  planChanges: number
  notes: string
  news: { at: string; text: string; link: string | null }[]
  exitDay: string | null
  exit: number | null
  reason: "STOP" | "TARGET" | "MANUAL" | null
  last: number
  pnl: number
  r: number
}
export interface Journal {
  trades: JournalTrade[]
  stats: Metrics & { pnl: number }
  comparison: { since: string; rows: (Metrics & { name: string; isYou: boolean })[] } | null
}

export interface BacktestSummary {
  id: number
  createdAt: string
  options: { pattern: string | null; from: string; to: string; minScore: number; holdBars: number; costPct: number }
  metrics: Metrics
  totalR: number
  randomAvgR: number
  found: number
  foundInShuffled: number
  verdict: "TOO_FEW" | "NO_EDGE" | "PROMISING"
}
export interface Backtest extends BacktestSummary {
  trades: {
    symbol: string; pattern: string; day: string; entryDay: string; exitDay: string
    entry: number; exit: number; matchScore: number; reason: "STOP" | "TARGET" | "TIMEOUT"; r: number
  }[]
}

export interface Comparison {
  patterns: number
  all: Metrics
  rows: { id: number; name: string; provider: string; model: string; take: Metrics; skip: Metrics }[]
}
export interface Review {
  id: number
  provider: string
  model: string
  trades: number
  tokens: number
  at: string
  summary: string
  findings: { finding: string; evidence: string }[]
  suggestions: string[]
}
