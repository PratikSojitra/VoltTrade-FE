"use client"

import React, { useEffect, useRef } from "react"
import { createChart, ColorType, ISeriesApi, AreaSeries } from "lightweight-charts"

interface MarketChartProps {
  data: any[]
  colors?: {
    backgroundColor?: string
    lineColor?: string
    textColor?: string
    areaTopColor?: string
    areaBottomColor?: string
  }
}

export function MarketChart({
  data,
  colors: {
    backgroundColor = "transparent",
    lineColor = "#2563eb",
    textColor = "#737373",
    areaTopColor = "#2563eb80",
    areaBottomColor = "#2563eb10",
  } = {},
}: MarketChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<any>(null)
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null)

  useEffect(() => {
    if (!chartContainerRef.current) return

    const handleResize = () => {
      chartRef.current.applyOptions({ width: chartContainerRef.current!.clientWidth })
    }

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: backgroundColor },
        textColor,
        fontSize: 10,
        fontFamily: "var(--font-geist-sans), sans-serif",
      },
      grid: {
        vertLines: { color: "#26262620" },
        horzLines: { color: "#26262620" },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
      timeScale: {
        borderVisible: false,
        timeVisible: true,
      },
      rightPriceScale: {
        borderVisible: false,
      },
      handleScale: true,
      handleScroll: true,
    })

    const newSeries = chart.addSeries(AreaSeries, {
      lineColor,
      topColor: areaTopColor,
      bottomColor: areaBottomColor,
      lineWidth: 2,
    })

    newSeries.setData(data)

    chartRef.current = chart
    seriesRef.current = newSeries

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      chart.remove()
    }
  }, [data, backgroundColor, lineColor, textColor, areaTopColor, areaBottomColor])

  return (
    <div className="bg-[#171717] border border-[#262626] rounded-xl p-4 overflow-hidden relative group">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-semibold text-white tracking-tight uppercase">Market Performance</h3>
          <p className="text-xs text-[#525252] font-medium tracking-wide mt-1">REAL-TIME DATA • NIFTY 50</p>
        </div>
        <div className="flex gap-2">
          {["1m", "5m", "15m", "1h", "1d"].map((t) => (
            <button key={t} className="px-2 py-1 text-[10px] font-bold text-[#737373] hover:text-white hover:bg-[#262626] rounded uppercase transition-colors">
              {t}
            </button>
          ))}
        </div>
      </div>
      <div ref={chartContainerRef} className="w-full" />
    </div>
  )
}
