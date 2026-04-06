"use client"

import React from "react"
import { Settings, Save, Key, Bell, Shield, Smartphone } from "lucide-react"

export default function SettingsPage() {
  return (
    <div className="space-y-6 max-w-[1200px] mx-auto py-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            Settings
          </h1>
          <p className="text-[#a3a3a3] font-medium text-sm mt-1">Manage your terminal preferences and API connections.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20">
          <Save className="w-4 h-4" />
          Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Settings Navigation */}
        <div className="space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-[#262626] text-white font-medium transition-colors">
            <Settings className="w-5 h-5 text-blue-500" />
            General
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-white font-medium transition-colors">
            <Key className="w-5 h-5" />
            Broker APIs
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-white font-medium transition-colors">
            <Bell className="w-5 h-5" />
            Notifications
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#a3a3a3] hover:bg-[#1a1a1a] hover:text-white font-medium transition-colors">
            <Shield className="w-5 h-5" />
            Security & Privacy
          </button>
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 space-y-6">
          
          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 space-y-6">
            <h2 className="text-xl font-bold text-white mb-4">General Preferences</h2>
            
            <div className="space-y-4">
               <div>
                 <label className="block text-sm font-bold text-[#737373] uppercase tracking-wider mb-2">Default Theme</label>
                 <select className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 px-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50">
                    <option>Dark Theme (Premium)</option>
                    <option>Light Theme</option>
                    <option>System Default</option>
                 </select>
               </div>

               <div>
                 <label className="block text-sm font-bold text-[#737373] uppercase tracking-wider mb-2">Default Chart Interval</label>
                 <select className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 px-4 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50">
                    <option>1 Minute</option>
                    <option>5 Minutes</option>
                    <option>15 Minutes</option>
                    <option>1 Hour</option>
                    <option>1 Day</option>
                 </select>
               </div>
            </div>
          </div>

          <div className="bg-[#171717] border border-[#262626] rounded-xl p-6 space-y-6">
            <h2 className="text-xl font-bold text-white mb-4">Broker API Integration</h2>
            <div className="p-4 bg-orange-600/10 border border-orange-600/30 rounded-lg">
                <p className="text-sm font-bold text-orange-500">Security Notice</p>
                <p className="text-xs text-[#a3a3a3] mt-1">API keys are stored securely on our encrypted vault. Never share your secret keys.</p>
            </div>
            
            <div className="space-y-4">
               <div>
                 <label className="block text-sm font-bold text-[#737373] uppercase tracking-wider mb-2">Zerodha Kite API Key</label>
                 <input type="password" placeholder="Enter API Key" className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 px-4 text-sm text-white focus:outline-none focus:border-blue-500" />
               </div>
               <div>
                 <label className="block text-sm font-bold text-[#737373] uppercase tracking-wider mb-2">Zerodha Kite API Secret</label>
                 <input type="password" placeholder="Enter API Secret" className="w-full bg-[#0a0a0a] border border-[#262626] rounded-lg py-2.5 px-4 text-sm text-white focus:outline-none focus:border-blue-500" />
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
