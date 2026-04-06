"use client"

import React from "react"
import Link from "next/link"
import { TrendingUp, Mail, Lock, User, ArrowRight } from "lucide-react"

export default function RegisterPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0a0a0a] relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md p-8 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-4 shadow-lg shadow-emerald-900/20">
            <TrendingUp className="text-white w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Create an Account</h1>
          <p className="text-[#a3a3a3] text-sm mt-2">Join VoltTrade and trade like a pro.</p>
        </div>

        <form className="space-y-4 bg-[#171717] border border-[#262626] p-6 rounded-2xl shadow-xl">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#737373] uppercase tracking-wider">Full Name</label>
            <div className="relative group">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-emerald-500 transition-colors" />
              <input 
                type="text" 
                placeholder="John Doe" 
                className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#737373] uppercase tracking-wider">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-emerald-500 transition-colors" />
              <input 
                type="email" 
                placeholder="john@example.com" 
                className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#737373] uppercase tracking-wider">Password</label>
            <div className="relative group">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737373] group-focus-within:text-emerald-500 transition-colors" />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#525252] focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-medium"
              />
            </div>
          </div>

          <button type="button" className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold transition-all shadow-lg shadow-emerald-900/20 mt-6">
            Create Account
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-xs text-[#737373] pt-4">
            Already have an account? <Link href="/login" className="text-white font-bold hover:underline">Sign In</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
