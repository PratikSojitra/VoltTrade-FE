import Link from "next/link"
import { bodyRow, headRow, linkClass, num, TableCard, td, th } from "@/components/ui/table"
import { chartLink, formatPrice, formatSigned, toneOf } from "@/lib/format"
import type { Stock } from "@/lib/types"
import { cn } from "@/lib/utils"
import { WatchButton } from "./watch-button"

export function WatchlistTable({ stocks }: { stocks: Stock[] }) {
  return (
    <TableCard>
      <thead>
        <tr className={headRow}>
          <th className={th}>Stock</th>
          <th className={`${th} text-right`}>Close</th>
          <th className={`${th} text-right`}>Change</th>
          <th className={`${th} text-right`}>My list</th>
        </tr>
      </thead>
      <tbody>
        {stocks.map((s) => (
          <tr key={s.symbol} className={bodyRow}>
            <td className={td}>
              <Link href={chartLink(s.symbol)} className={linkClass}>{s.symbol}</Link>
              <span className="block text-xs text-[#737373]">{s.name}</span>
            </td>
            <td className={num}>{formatPrice(s.close)}</td>
            <td className={cn(num, toneOf(s.change))}>
              {formatSigned(s.changePct, 2)}%<span className="block text-xs">{formatSigned(s.change, 2)}</span>
            </td>
            <td className={`${td} text-right`}><WatchButton stock={s} /></td>
          </tr>
        ))}
      </tbody>
    </TableCard>
  )
}
