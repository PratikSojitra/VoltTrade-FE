"use client"

import React from "react"
import {
  CandlestickSeries, ColorType, createChart, createSeriesMarkers, HistogramSeries, LineSeries, LineStyle,
  type IChartApi, type ISeriesApi, type ISeriesMarkersPluginApi, type Time,
} from "lightweight-charts"
import type { Candle, PatternShape } from "@/lib/types"

const labels: Record<string, string> = {
  base: "Base", pole: "Pole", flagLow: "Flag low", low1: "Low 1", neck: "Neck", low2: "Low 2",
  rim1: "Rim 1", cupLow: "Cup low", rim2: "Rim 2", handleLow: "Handle low", top: "Top", floor: "Floor",
}
const isLow = (label: string) => ["base", "flagLow", "low1", "low2", "cupLow", "handleLow", "floor"].includes(label)

/** The look of every candle chart in the app. */
export function createPriceChart(container: HTMLElement, showTime = false) {
  const chart = createChart(container, {
    autoSize: true,
    layout: { background: { type: ColorType.Solid, color: "transparent" }, textColor: "#a3a3a3", panes: { separatorColor: "#262626" } },
    grid: { vertLines: { visible: false }, horzLines: { color: "#262626" } },
    rightPriceScale: { borderVisible: false },
    timeScale: { borderVisible: false, timeVisible: showTime, secondsVisible: false },
  })
  const candles = chart.addSeries(CandlestickSeries, {
    upColor: "#10b981", downColor: "#f43f5e", wickUpColor: "#10b981", wickDownColor: "#f43f5e", borderVisible: false,
  })
  const volume = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceLineVisible: false, lastValueVisible: false }, 1)
  chart.panes()[1]?.setHeight(80)
  return { chart, candles, volume }
}
export const volumeColor = (c: { open: number; close: number }) => (c.close >= c.open ? "#10b98166" : "#f43f5e66")

interface Parts {
  chart: IChartApi
  candles: ISeriesApi<"Candlestick">
  volume: ISeriesApi<"Histogram">
  markers: ISeriesMarkersPluginApi<Time>
}

interface CandleChartProps {
  candles: Candle[]
  shape?: PatternShape
  /** How many of the latest days to show when no pattern is selected. */
  days: number
}

export function CandleChart({ candles, shape, days }: CandleChartProps) {
  const container = React.useRef<HTMLDivElement>(null)
  const parts = React.useRef<Parts | null>(null)

  React.useEffect(() => {
    const { chart, candles, volume } = createPriceChart(container.current!)
    parts.current = { chart, candles, volume, markers: createSeriesMarkers(candles, []) }
    return () => {
      parts.current = null
      chart.remove()
    }
  }, [])

  React.useEffect(() => {
    const p = parts.current!
    p.candles.setData(candles.map(({ day, open, high, low, close }) => ({ time: day, open, high, low, close })))
    p.volume.setData(candles.map((c) => ({ time: c.day, value: c.volume, color: volumeColor(c) })))
  }, [candles])

  // The selected pattern: marked points, and its three prices from the breakout to the end.
  React.useEffect(() => {
    const { chart, markers } = parts.current!
    const lastIndex = candles.length - 1
    if (!shape) {
      markers.setMarkers([])
      chart.timeScale().setVisibleLogicalRange({ from: lastIndex - days, to: lastIndex + 3 })
      return
    }
    const indexOf = (day: string) => candles.findIndex((c) => c.day >= day)
    const start = indexOf(shape.startDay)
    const trigger = indexOf(shape.day)
    const end = shape.endDay ? indexOf(shape.endDay) : lastIndex
    markers.setMarkers(
      [
        ...shape.points.map((p) => ({
          time: p.day as Time, text: labels[p.label] ?? p.label, color: "#a78bfa",
          position: isLow(p.label) ? ("belowBar" as const) : ("aboveBar" as const), shape: "circle" as const,
        })),
        { time: shape.day as Time, text: "Breakout", color: "#3b82f6", position: "belowBar" as const, shape: "arrowUp" as const },
      ].sort((a, b) => (String(a.time) < String(b.time) ? -1 : 1)),
    )
    const span = candles.slice(start, Math.max(end, Math.min(trigger + 20, lastIndex)) + 1)
    const lines = (
      [[shape.level, "#3b82f6", "Breakout"], [shape.stop, "#f43f5e", "Stop"], [shape.target, "#10b981", "Target"]] as const
    ).map(([value, color, title]) => {
      const line = chart.addSeries(LineSeries, { color, title, lineWidth: 1, lineStyle: LineStyle.Dashed, priceLineVisible: false, crosshairMarkerVisible: false })
      line.setData(span.map((c) => ({ time: c.day, value })))
      return line
    })
    chart.timeScale().setVisibleLogicalRange({ from: Math.max(0, start - 20), to: Math.max(end, trigger + 20) + 5 })
    return () => {
      // The whole chart may already be gone when the page closes.
      if (parts.current) for (const line of lines) chart.removeSeries(line)
    }
  }, [candles, shape, days])

  return <div ref={container} className="h-[460px] w-full" role="img" aria-label="Daily candlestick chart with volume" />
}
