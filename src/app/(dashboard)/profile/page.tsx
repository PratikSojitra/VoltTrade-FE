"use client"

import React from "react"
import { User, Mail, Phone, MapPin, Briefcase, Award, CreditCard, ShieldCheck } from "lucide-react"

export default function ProfilePage() {
  return (
    <div className="space-y-6 max-w-[1000px] mx-auto py-6">
      
      {/* Profile Header Card */}
      <div className="w-full bg-[#171717] border border-[#262626] rounded-2xl overflow-hidden relative">
        <div className="h-32 bg-gradient-to-r from-blue-900/40 via-blue-800/20 to-[#171717]"></div>
        
        <div className="px-8 pb-8 relative">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12">
            <div className="flex items-end gap-6">
              <div className="w-24 h-24 rounded-2xl bg-blue-600 flex items-center justify-center border-4 border-[#171717] shadow-xl shadow-blue-900/20">
                <span className="text-4xl font-bold text-white uppercase">JD</span>
              </div>
              <div className="mb-2">
                <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
                  John Doe
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-yellow-500/10 text-yellow-500 rounded border border-yellow-500/20 uppercase tracking-widest flex items-center gap-1">
                    <Award className="w-3 h-3" /> Pro Trader
                  </span>
                </h1>
                <p className="text-[#a3a3a3] font-medium text-sm mt-1">Joined January 2024</p>
              </div>
            </div>
            
            <button className="px-6 py-2 rounded-lg bg-[#262626] text-white text-sm font-bold hover:bg-[#333333] transition-colors self-start md:self-auto md:mb-2">
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Personal Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Personal Information</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest flex items-center gap-2">
                  <User className="w-3 h-3" /> Full Name
                </p>
                <p className="text-sm font-medium text-white">Johnathan Doe</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest flex items-center gap-2">
                  <Mail className="w-3 h-3" /> Email Address
                </p>
                <p className="text-sm font-medium text-white">john.doe@example.com</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest flex items-center gap-2">
                  <Phone className="w-3 h-3" /> Phone Number
                </p>
                <p className="text-sm font-medium text-white">+91 98765 43210</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-[#737373] uppercase tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> Location
                </p>
                <p className="text-sm font-medium text-white">Mumbai, India</p>
              </div>
            </div>
          </div>
          
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6">
            <h2 className="text-lg font-bold text-white mb-6">Connected Brokers</h2>
            <div className="flex items-center justify-between p-4 bg-[#0a0a0a] border border-[#262626] rounded-lg">
               <div className="flex items-center gap-4">
                 <div className="w-10 h-10 rounded-lg bg-orange-600/20 flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-orange-500" />
                 </div>
                 <div>
                   <p className="text-sm font-bold text-white">Zerodha Kite</p>
                   <p className="text-xs text-[#a3a3a3]">Status: <span className="text-emerald-500 font-bold">Connected</span></p>
                 </div>
               </div>
               <button className="px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-500/10 rounded transition-colors uppercase">Disconnect</button>
            </div>
          </div>
        </div>

        {/* Plan & Billing */}
        <div className="space-y-6">
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 border-t-4 border-t-yellow-500 shadow-xl shadow-yellow-900/5">
            <div className="flex items-center gap-3 mb-4">
               <div className="p-2 bg-yellow-500/10 rounded-lg text-yellow-500">
                  <Award className="w-5 h-5" />
               </div>
               <h2 className="text-lg font-bold text-white">Subscription</h2>
            </div>
            <p className="text-2xl font-bold text-white tracking-tight">Pro Plan</p>
            <p className="text-sm text-[#a3a3a3] mt-1 mb-6">Billed annually at ₹9,999/yr</p>
            
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2 text-sm text-[#d4d4d4]">
                 <ShieldCheck className="w-4 h-4 text-emerald-500" /> Multi-broker sync
              </li>
              <li className="flex items-center gap-2 text-sm text-[#d4d4d4]">
                 <ShieldCheck className="w-4 h-4 text-emerald-500" /> AI Insights enabled
              </li>
              <li className="flex items-center gap-2 text-sm text-[#d4d4d4]">
                 <ShieldCheck className="w-4 h-4 text-emerald-500" /> Sub-second execution
              </li>
            </ul>

            <button className="w-full py-2.5 rounded-lg bg-[#262626] text-white text-sm font-bold hover:bg-[#333333] transition-colors">
              Manage Billing
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}
