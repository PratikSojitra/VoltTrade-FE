"use client"

import React from "react"
import { OrderTable } from "@/components/analytics/order-table"
import { PerformanceChart } from "@/components/analytics/performance-chart"

export default function AnalyticsPage() {
  return (
    <div className="space-y-8 max-w-[1200px] mx-auto py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
          Analytics
          <span className="text-xs font-bold px-2 py-0.5 bg-emerald-600/10 text-emerald-500 rounded border border-emerald-500/20">LIVE</span>
        </h1>
        <p className="text-[#a3a3a3] font-medium text-sm">Real‑time order flow and portfolio performance insights.</p>
      </div>

      {/* Performance Chart */}
      <section className="bg-[#171717] border border-[#262626] rounded-xl p-4">
        <h2 className="text-lg font-semibold text-white mb-3">Portfolio Performance</h2>
        <PerformanceChart />
      </section>

      {/* Order Table */}
      <section className="bg-[#171717] border border-[#262626] rounded-xl p-4">
        <h2 className="text-lg font-semibold text-white mb-3">Recent Orders</h2>
        <OrderTable />
      </section>
    </div>
  )
}
