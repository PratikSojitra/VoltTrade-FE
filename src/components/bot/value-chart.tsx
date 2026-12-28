"use client"

import React from "react"
import { ColorType, createChart, LineSeries, type IChartApi } from "lightweight-charts"

interface Line {
  name: string
  color: string
  values: { day: string; value: number }[]
}

const inLakh = (n: number) => `₹${(n / 100_000).toFixed(2)} L`

export function ValueChart({ lines, format = inLakh }: { lines: Line[]; format?: (n: number) => string }) {
  const container = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const chart: IChartApi = createChart(container.current!, {
      autoSize: true,
      layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#a3a3a3" },
      grid: { vertLines: { visible: false }, horzLines: { color: "#262626" } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false },
      localization: { priceFormatter: format },
    })
    for (const line of lines) {
      const series = chart.addSeries(LineSeries, { color: line.color, lineWidth: 2, priceLineVisible: false })
      series.setData(line.values.map((v) => ({ time: v.day, value: v.value })))
    }
    chart.timeScale().fitContent()
    return () => chart.remove()
  }, [lines, format])

  return (
    <figure className="space-y-3">
      <figcaption className="flex flex-wrap gap-4">
        {lines.map((line) => (
          <span key={line.name} className="flex items-center gap-2 text-xs font-medium text-[#a3a3a3]">
            <span aria-hidden className="w-3 h-0.5" style={{ background: line.color }} />
            {line.name}
          </span>
        ))}
      </figcaption>
      <div ref={container} className="h-[260px] w-full" />
    </figure>
  )
}
