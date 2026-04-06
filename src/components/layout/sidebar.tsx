"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  ListTree, 
  Briefcase, 
  BarChart3, 
  History, 
  Settings,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  LogOut,
  UserCircle
} from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Watchlist", href: "/watchlist", icon: ListTree },
  { name: "Positions", href: "/positions", icon: Briefcase },
  { name: "Orders", href: "/orders", icon: BarChart3 },
  { name: "Portfolio", href: "/portfolio", icon: History },
  { name: "Analytics", href: "/analytics", icon: TrendingUp },
]

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <div className={cn(
      "flex flex-col h-screen bg-[#0a0a0a] border-r border-[#262626] transition-all duration-300 ease-in-out",
      collapsed ? "w-20" : "w-64"
    )}>
      {/* Logo */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <TrendingUp className="text-white w-5 h-5" />
        </div>
        {!collapsed && <span className="text-xl font-bold text-white tracking-tight">VoltTrade</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg transition-colors group",
                isActive 
                  ? "bg-blue-600/10 text-blue-500" 
                  : "text-[#a3a3a3] hover:bg-[#171717] hover:text-white"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-colors",
                isActive ? "text-blue-500" : "group-hover:text-white"
              )} />
              {!collapsed && <span className="font-medium">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#262626]">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-[#a3a3a3] hover:bg-[#171717] hover:text-white"
          )}
        >
          <Settings className="w-5 h-5" />
          {!collapsed && <span className="font-medium">Settings</span>}
        </Link>
        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 px-3 py-3 rounded-lg transition-colors group mt-1",
            pathname === "/profile"
              ? "bg-blue-600/10 text-blue-500" 
              : "text-[#a3a3a3] hover:bg-[#171717] hover:text-white"
          )}
        >
          <UserCircle className={cn(
            "w-5 h-5 transition-colors",
            pathname === "/profile" ? "text-blue-500" : "group-hover:text-white"
          )} />
          {!collapsed && <span className="font-medium">Profile</span>}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center gap-3 w-full px-3 py-3 rounded-lg transition-colors text-[#a3a3a3] hover:bg-[#171717] hover:text-white"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          {!collapsed && <span className="font-medium">Collapse</span>}
        </button>
      </div>
    </div>
  )
}
