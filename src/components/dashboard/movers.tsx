"use client"

import Link from "next/link"
import useSWR from "swr"
import { cardClass } from "@/components/ui/form"
import { StateMessage } from "@/components/ui/state-message"
import { messageOf } from "@/lib/api"
import { chartLink, formatPrice, formatSigned, toneOf } from "@/lib/format"
import type { Stock } from "@/lib/types"
import { cn } from "@/lib/utils"

function MoverList({ title, stocks }: { title: string; stocks: Stock[] }) {
  return (
    <section className={cardClass}>
      <h2 className="text-lg font-bold text-white mb-2">{title}</h2>
      {stocks.length === 0 && <p className="text-sm text-[#a3a3a3] py-2">None on this day.</p>}
      <ul className="divide-y divide-[#262626]">
        {stocks.map((s) => (
          <li key={s.symbol}>
            <Link href={chartLink(s.symbol)} className="flex justify-between py-2.5 text-sm group">
              <span className="font-bold text-white group-hover:text-blue-500 transition-colors">{s.symbol}</span>
              <span className="tabular-nums text-[#a3a3a3]">
                {formatPrice(s.close)} <span className={cn("font-bold ml-2", toneOf(s.change))}>{formatSigned(s.changePct, 2)}%</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Movers() {
  const { data, error, mutate } = useSWR<Stock[]>("/stocks")
  if (error && !data) return <div className={cardClass}><StateMessage kind="error" title="Could not load the stocks" detail={messageOf(error)} onRetry={() => mutate()} /></div>
  if (!data?.length) return null
  const sorted = [...data].sort((a, b) => b.changePct - a.changePct)
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <MoverList title="Top gainers" stocks={sorted.filter((s) => s.changePct > 0).slice(0, 5)} />
      <MoverList title="Top losers" stocks={sorted.filter((s) => s.changePct < 0).slice(-5).reverse()} />
    </div>
  )
}
