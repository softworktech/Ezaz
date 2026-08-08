import type React from "react"
import type { Metadata } from "next"
import { AdminAuthProvider } from "@/lib/auth-context"

export const metadata: Metadata = {
  title: "Adelex Admin Panel",
  description: "Adelex Admin Dashboard",
  robots: "noindex, nofollow",
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminAuthProvider>{children}</AdminAuthProvider>
}
