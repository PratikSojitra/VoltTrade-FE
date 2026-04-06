"use client"

import React, { useEffect, useRef } from "react"
import { createChart, ColorType, LineSeries } from "lightweight-charts"

// Mock portfolio value over time
const mockData = [
  { time: "2024-01-01", value: 100000 },
  { time: "2024-02-01", value: 102500 },
  { time: "2024-03-01", value: 105000 },
  { time: "2024-04-01", value: 103200 },
  { time: "2024-05-01", value: 108000 },
  { time: "2024-06-01", value: 110500 },
  { time: "2024-07-01", value: 112000 },
]

export function PerformanceChart() {
  const chartContainer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!chartContainer.current) return
    const chart = createChart(chartContainer.current, {
      width: chartContainer.current.clientWidth,
      height: 300,
      layout: { background: { type: ColorType.Solid, color: "#0a0a0a" }, textColor: "#ffffff" },
      grid: { vertLines: { color: "#262626" }, horzLines: { color: "#262626" } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: "#262626" },
      timeScale: { borderColor: "#262626", timeVisible: true, secondsVisible: false },
    })
    const lineSeries = chart.addSeries(LineSeries, {
      color: "#2563eb",
      lineWidth: 2,
    })
    lineSeries.setData(mockData)
    return () => chart.remove()
  }, [])

  return <div ref={chartContainer} className="w-full rounded-xl overflow-hidden" />
}
