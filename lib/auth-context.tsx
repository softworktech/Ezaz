"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { authApi, adminApi, setToken, getToken, type User, type AdminUser } from "@/lib/api"

// ── Customer Auth Context ─────────────────────────────────────────────
interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string, confirmPassword: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (token) {
      authApi
        .profile()
        .then(setUser)
        .catch(() => setToken(null))
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = async (email: string, password: string) => {
    const data = await authApi.login(email, password)
    setToken(data.token)
    setUser(data.user)
  }

  const register = async (name: string, email: string, password: string, confirmPassword: string) => {
    const data = await authApi.register(name, email, password, confirmPassword)
    setToken(data.token)
    setUser(data.user)
  }

  const logout = async () => {
    await authApi.logout().catch(() => {})
    setToken(null)
    setUser(null)
  }

  const updateProfile = async (data: Partial<User>) => {
    const updated = await authApi.updateProfile(data)
    setUser(updated)
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn: !!user, isLoading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}

// ── Admin Auth Context ────────────────────────────────────────────────
interface AdminAuthContextType {
  admin: AdminUser | null
  isAdminLoggedIn: boolean
  adminLogin: (email: string, password: string) => Promise<void>
  adminLogout: () => void
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null)

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("adelex_admin")
      if (stored) {
        try {
          return JSON.parse(stored)
        } catch {}
      }
    }
    return null
  })

  useEffect(() => {
    // any side effects if needed
  }, [])

  const adminLogin = async (email: string, password: string) => {
    const data = await adminApi.loginAsAdmin(email, password)
    setToken(data.token)
    setAdmin(data.admin)
    localStorage.setItem("adelex_admin", JSON.stringify(data.admin))
  }

  const adminLogout = () => {
    setToken(null)
    setAdmin(null)
    localStorage.removeItem("adelex_admin")
    localStorage.removeItem("adelex_token")
  }

  return (
    <AdminAuthContext.Provider value={{ admin, isAdminLoggedIn: !!admin, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext)
  if (!ctx) throw new Error("useAdminAuth must be used within AdminAuthProvider")
  return ctx
}
