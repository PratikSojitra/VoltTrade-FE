"use client"

import React from "react"
import { MoreVertical, XCircle, CheckCircle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface OrderItem {
  id: string
  symbol: string
  side: "Buy" | "Sell"
  qty: number
  price: string
  status: "Pending" | "Filled" | "Cancelled"
  time: string
}

const mockOrders: OrderItem[] = [
  { id: "#001", symbol: "RELIANCE", side: "Buy", qty: 10, price: "2,950.00", status: "Pending", time: "10:15 AM" },
  { id: "#002", symbol: "TCS", side: "Sell", qty: 5, price: "3,860.00", status: "Filled", time: "09:45 AM" },
  { id: "#003", symbol: "ZOMATO", side: "Buy", qty: 200, price: "180.00", status: "Cancelled", time: "08:30 AM" },
  { id: "#004", symbol: "INFY", side: "Buy", qty: 20, price: "1,515.00", status: "Pending", time: "11:05 AM" },
]

export function OrderTable() {
  return (
    <div className="w-full bg-[#171717] border border-[#262626] rounded-xl overflow-hidden">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#0a0a0a] border-b border-[#262626]">
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider">Order ID</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider">Instrument</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-center">Side</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Qty</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Price</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-center">Status</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-right">Time</th>
            <th className="px-6 py-4 text-xs font-bold text-[#737373] uppercase tracking-wider text-center">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#262626]">
          {mockOrders.map((order) => (
            <tr key={order.id} className="group hover:bg-[#262626]/50 transition-colors">
              <td className="px-6 py-4 text-sm font-medium text-[#a3a3a3]">{order.id}</td>
              <td className="px-6 py-4">
                <span className="text-sm font-bold text-white tracking-widest">{order.symbol}</span>
                <span className="block text-[10px] text-[#737373]">NSE</span>
              </td>
              <td className="px-6 py-4 text-center">
                <span className={cn(
                  "px-2 py-0.5 text-xs font-bold rounded",
                  order.side === "Buy" ? "bg-emerald-600/10 text-emerald-500" : "bg-rose-600/10 text-rose-500"
                )}> {order.side} </span>
              </td>
              <td className="px-6 py-4 text-right text-sm font-medium text-white">{order.qty}</td>
              <td className="px-6 py-4 text-right text-sm text-[#a3a3a3]">{order.price}</td>
              <td className="px-6 py-4 text-center">
                {order.status === "Pending" && (
                  <span className="flex items-center gap-1 text-xs text-amber-500">
                    <Clock className="w-3 h-3" /> Pending
                  </span>
                )}
                {order.status === "Filled" && (
                  <span className="flex items-center gap-1 text-xs text-emerald-500">
                    <CheckCircle className="w-3 h-3" /> Filled
                  </span>
                )}
                {order.status === "Cancelled" && (
                  <span className="flex items-center gap-1 text-xs text-rose-500">
                    <XCircle className="w-3 h-3" /> Cancelled
                  </span>
                )}
              </td>
              <td className="px-6 py-4 text-right text-sm text-[#a3a3a3]">{order.time}</td>
              <td className="px-6 py-4 text-center">
                <button className="p-1.5 rounded-md bg-rose-600/10 text-rose-500 hover:bg-rose-600 hover:text-white transition-all opacity-0 group-hover:opacity-100" title="Cancel Order">
                  <XCircle className="w-4 h-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
