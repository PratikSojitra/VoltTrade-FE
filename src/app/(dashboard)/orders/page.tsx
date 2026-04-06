"use client"

import React from "react"
import { Filter, Download, PlusSquare, Clock, CheckCircle2, XCircle } from "lucide-react"
import { OrderTable } from "@/components/analytics/order-table"
import { cn } from "@/lib/utils"

export default function OrdersPage() {
  return (
    <div className="space-y-6 max-w-[1200px] mx-auto py-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Order Book
            <span className="text-xs font-bold px-2 py-0.5 bg-[#262626] text-[#a3a3a3] rounded border border-[#333333]">ALL</span>
          </h1>
          <p className="text-[#a3a3a3] font-medium text-sm mt-1">Track history, working orders, and executions.</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171717] border border-[#262626] text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-all">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#171717] border border-[#262626] text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-[#262626] transition-all">
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Order Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-blue-600 shadow-lg shadow-blue-900/10 transition-all hover:bg-[#1a1a1a]">
          <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Total Orders</p>
          <p className="text-2xl font-bold text-white tracking-tight">14</p>
          <p className="text-[10px] font-medium text-[#525252] mt-1 uppercase">Today</p>
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-amber-500 shadow-lg shadow-amber-900/10 transition-all hover:bg-[#1a1a1a] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Working / Pending</p>
            <p className="text-2xl font-bold text-amber-500 tracking-tight">2</p>
          </div>
          <Clock className="w-8 h-8 text-amber-500/20" />
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-emerald-500 shadow-lg shadow-emerald-900/10 transition-all hover:bg-[#1a1a1a] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Filled</p>
            <p className="text-2xl font-bold text-emerald-500 tracking-tight">10</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500/20" />
        </div>

        <div className="bg-[#171717] border border-[#262626] rounded-xl p-5 border-l-4 border-l-rose-500 shadow-lg shadow-rose-900/10 transition-all hover:bg-[#1a1a1a] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest mb-1">Cancelled</p>
            <p className="text-2xl font-bold text-rose-500 tracking-tight">2</p>
          </div>
          <XCircle className="w-8 h-8 text-rose-500/20" />
        </div>
      </div>

      {/* Main Orders Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">Full Order Log</h2>
          <div className="flex items-center gap-1 bg-[#171717] border border-[#262626] rounded-lg p-1">
             <button className="px-3 py-1.5 rounded bg-[#262626] text-[10px] font-bold text-white uppercase shadow-sm">All</button>
             <button className="px-3 py-1.5 rounded text-[10px] font-bold text-[#737373] hover:text-white uppercase transition-colors">Pending</button>
             <button className="px-3 py-1.5 rounded text-[10px] font-bold text-[#737373] hover:text-white uppercase transition-colors">Completed</button>
          </div>
        </div>
        <OrderTable />
      </div>

    </div>
  )
}
