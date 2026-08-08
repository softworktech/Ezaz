"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { adminApi, type DashboardStats } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  processing: "bg-blue-100 text-blue-700 border-blue-200",
  shipped: "bg-purple-100 text-purple-700 border-purple-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
}

const STATUS_LABELS: Record<string, string> = {
  pending: "অপেক্ষমান",
  processing: "প্রক্রিয়াধীন",
  shipped: "পাঠানো হয়েছে",
  delivered: "পৌঁছেছে",
  cancelled: "বাতিল",
}

const PIE_COLORS = ["#f59e0b", "#3b82f6", "#8b5cf6", "#22c55e", "#ef4444"]

// Mock data fallback when API not ready
const MOCK_STATS: DashboardStats = {
  total_orders: 1247,
  total_revenue: 3842500,
  total_users: 5830,
  total_products: 342,
  orders_today: 48,
  revenue_today: 127800,
  recent_orders: [
    { id: 1, user_id: 1, user: { id: 1, name: "রাহেলা বেগম", email: "rahela@gmail.com" }, status: "pending", total: 5500, shipping_address: "ঢাকা", phone: "01711000001", payment_method: "cod", payment_status: "pending", items: [], created_at: new Date().toISOString() },
    { id: 2, user_id: 1, user: { id: 2, name: "করিম সাহেব", email: "karim@gmail.com" }, status: "processing", total: 25000, shipping_address: "চট্টগ্রাম", phone: "01811000002", payment_method: "bkash", payment_status: "paid", items: [], created_at: new Date().toISOString() },
    { id: 3, user_id: 1, user: { id: 3, name: "সুমাইয়া খানম", email: "sumaiya@gmail.com" }, status: "delivered", total: 1200, shipping_address: "সিলেট", phone: "01911000003", payment_method: "cod", payment_status: "paid", items: [], created_at: new Date().toISOString() },
    { id: 4, user_id: 1, user: { id: 4, name: "তামিম ইকবাল", email: "tamim@gmail.com" }, status: "shipped", total: 3500, shipping_address: "রাজশাহী", phone: "01611000004", payment_method: "cod", payment_status: "pending", items: [], created_at: new Date().toISOString() },
    { id: 5, user_id: 1, user: { id: 5, name: "নাসরিন আক্তার", email: "nasrin@gmail.com" }, status: "cancelled", total: 800, shipping_address: "খুলনা", phone: "01511000005", payment_method: "cod", payment_status: "pending", items: [], created_at: new Date().toISOString() },
  ],
  top_products: [],
  monthly_revenue: [
    { month: "জানুয়ারি", revenue: 280000 },
    { month: "ফেব্রুয়ারি", revenue: 320000 },
    { month: "মার্চ", revenue: 410000 },
    { month: "এপ্রিল", revenue: 390000 },
    { month: "মে", revenue: 510000 },
    { month: "জুন", revenue: 480000 },
    { month: "জুলাই", revenue: 620000 },
    { month: "আগস্ট", revenue: 580000 },
  ],
  order_status_counts: [
    { status: "pending", count: 124 },
    { status: "processing", count: 89 },
    { status: "shipped", count: 203 },
    { status: "delivered", count: 785 },
    { status: "cancelled", count: 46 },
  ],
}

const EMPTY_STATS: DashboardStats = {
  total_orders: 0,
  total_revenue: 0,
  total_users: 0,
  total_products: 0,
  orders_today: 0,
  revenue_today: 0,
  recent_orders: [],
  top_products: [],
  monthly_revenue: [],
  order_status_counts: [],
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi
      .dashboard()
      .then(setStats)
      .catch(() => setStats(EMPTY_STATS))
      .finally(() => setLoading(false))
  }, [])

  const statCards = [
    {
      label: "মোট অর্ডার",
      value: stats.total_orders.toLocaleString(),
      sub: `আজ: ${stats.orders_today}`,
      icon: ShoppingBag,
      gradient: "from-orange-400 to-orange-600",
      bg: "bg-orange-50",
    },
    {
      label: "মোট আয়",
      value: `৳${(stats.total_revenue / 1000).toFixed(0)}K`,
      sub: `আজ: ৳${stats.revenue_today.toLocaleString()}`,
      icon: TrendingUp,
      gradient: "from-emerald-400 to-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: "মোট ব্যবহারকারী",
      value: stats.total_users.toLocaleString(),
      sub: "নিবন্ধিত",
      icon: Users,
      gradient: "from-blue-400 to-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "মোট পণ্য",
      value: stats.total_products.toLocaleString(),
      sub: "সক্রিয়",
      icon: Package,
      gradient: "from-purple-400 to-purple-600",
      bg: "bg-purple-50",
    },
  ]

  return (
    <AdminShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">ড্যাশবোর্ড</h1>
          <p className="text-slate-500 text-sm mt-1">আপনার ব্যবসার সামগ্রিক চিত্র</p>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {statCards.map((card) => (
            <Card key={card.label} className="border-0 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <CardContent className="p-3 sm:p-5">
                <div className="flex items-start justify-between">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${card.bg} flex items-center justify-center`}>
                    <div className={`w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br ${card.gradient} rounded-lg flex items-center justify-center`}>
                      <card.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" />
                </div>
                <div className="mt-3 sm:mt-4">
                  <p className="text-lg sm:text-2xl font-bold text-slate-800 break-words">{card.value}</p>
                  <p className="text-slate-500 text-xs sm:text-sm mt-1 line-clamp-1">{card.label}</p>
                  <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">{card.sub}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Revenue chart */}
          <Card className="xl:col-span-2 border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-slate-800 text-base font-semibold">মাসিক আয়</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={stats.monthly_revenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#94a3b8" }}
                    tickFormatter={(v) => `৳${(v / 1000).toFixed(0)}K`}
                  />
                  <Tooltip
                    formatter={(v: number) => [`৳${v.toLocaleString()}`, "আয়"]}
                    contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="url(#gradient)"
                    strokeWidth={2.5}
                    dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#3b82f6" />
                    </linearGradient>
                  </defs>
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Order status pie */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-slate-800 text-base font-semibold">অর্ডারের অবস্থা</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={stats.order_status_counts}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {stats.order_status_counts.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v, name) => [v, STATUS_LABELS[name as string] || name]}
                    contentStyle={{ borderRadius: 8, fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {stats.order_status_counts.map((item, i) => (
                  <div key={item.status} className="flex items-center justify-between text-xs">
                    <div className="flex items-center space-x-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                      <span className="text-slate-600">{STATUS_LABELS[item.status] || item.status}</span>
                    </div>
                    <span className="font-medium text-slate-800">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent orders */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-slate-800 text-base font-semibold">সাম্প্রতিক অর্ডার</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left py-2.5 px-3 text-slate-500 font-medium">অর্ডার ID</th>
                    <th className="text-left py-2.5 px-3 text-slate-500 font-medium">গ্রাহক</th>
                    <th className="text-left py-2.5 px-3 text-slate-500 font-medium">ঠিকানা</th>
                    <th className="text-left py-2.5 px-3 text-slate-500 font-medium">পরিমাণ</th>
                    <th className="text-left py-2.5 px-3 text-slate-500 font-medium">অবস্থা</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_orders.map((order) => (
                    <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-3 font-mono text-slate-600">#{order.id}</td>
                      <td className="py-3 px-3">
                        <div>
                          <p className="font-medium text-slate-800">{order.user?.name}</p>
                          <p className="text-slate-400 text-xs">{order.user?.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{order.shipping_address}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800">৳{order.total.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <Badge
                          variant="outline"
                          className={`text-xs ${STATUS_COLORS[order.status] || ""}`}
                        >
                          {STATUS_LABELS[order.status] || order.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  )
}
