"use client"

import type React from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useAdminAuth } from "@/lib/auth-context"
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tag,
  Image as ImageIcon,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Bell,
  Shield,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

const navItems = [
  { label: "ড্যাশবোর্ড", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "পণ্য", href: "/admin/products", icon: Package },
  { label: "অর্ডার", href: "/admin/orders", icon: ShoppingBag },
  { label: "ব্যবহারকারী", href: "/admin/users", icon: Users },
  { label: "ক্যাটেগরি", href: "/admin/categories", icon: Tag },
  { label: "ব্র্যান্ড", href: "/admin/brands", icon: Tag },
  { label: "ব্যানার", href: "/admin/banners", icon: ImageIcon },
  { label: "সেটিংস", href: "/admin/settings", icon: Settings },
]

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { admin, isAdminLoggedIn, adminLogout } = useAdminAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (mounted && !isAdminLoggedIn) {
      router.replace("/admin/login")
    }
  }, [mounted, isAdminLoggedIn, router])

  if (!mounted || !isAdminLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white/60 animate-pulse">যাচাই করা হচ্ছে...</div>
      </div>
    )
  }

  const handleLogout = () => {
    adminLogout()
    router.push("/admin/login")
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full bg-gradient-to-b from-slate-900 to-slate-800 z-50 flex flex-col transition-all duration-300",
          collapsed ? "w-20" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-white/10">
          {!collapsed && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-lg">Adelex</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className="text-white/60 hover:text-white hover:bg-white/10 hidden lg:flex"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(false)}
            className="text-white/60 hover:text-white hover:bg-white/10 lg:hidden"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg shadow-purple-500/20"
                    : "text-white/60 hover:text-white hover:bg-white/10",
                  collapsed ? "justify-center" : "space-x-3",
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Admin Info + Logout */}
        <div className="p-3 border-t border-white/10">
          {!collapsed ? (
            <div className="flex items-center space-x-3 p-2 rounded-xl bg-white/5 mb-2">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-purple-600 text-white text-xs">
                  {admin?.name?.charAt(0) || "A"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{admin?.name}</p>
                <p className="text-white/40 text-xs truncate">{admin?.role || "Admin"}</p>
              </div>
            </div>
          ) : null}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "text-white/60 hover:text-red-400 hover:bg-red-500/10 w-full transition-colors",
              collapsed ? "justify-center px-0" : "justify-start space-x-2",
            )}
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && <span>লগআউট</span>}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className={cn("flex-1 flex flex-col min-w-0 min-h-screen transition-all duration-300", collapsed ? "lg:ml-20" : "lg:ml-64")}>
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30 shadow-sm">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-slate-600"
          >
            <Menu className="w-5 h-5" />
          </Button>

          <div className="flex items-center space-x-2 lg:ml-0 ml-2">
            <span className="text-slate-600 text-sm hidden sm:block">
              {navItems.find((n) => pathname.startsWith(n.href))?.label || "অ্যাডমিন"}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="relative text-slate-600">
              <Bell className="w-5 h-5" />
              <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-red-500">
                3
              </Badge>
            </Button>
            <Avatar className="w-8 h-8 cursor-pointer">
              <AvatarFallback className="bg-purple-600 text-white text-xs">
                {admin?.name?.charAt(0) || "A"}
              </AvatarFallback>
            </Avatar>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
