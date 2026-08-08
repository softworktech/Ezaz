"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { ordersApi, type Order } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Search, Eye, Loader2, ShoppingBag } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const STATUS_LABELS: Record<string, string> = {
  pending: "অপেক্ষমান", processing: "প্রক্রিয়াধীন",
  shipped: "পাঠানো হয়েছে", delivered: "পৌঁছেছে", cancelled: "বাতিল",
}
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  processing: "bg-blue-100 text-blue-700 border-blue-200",
  shipped: "bg-purple-100 text-purple-700 border-purple-200",
  delivered: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
}

const MOCK_ORDERS: Order[] = Array.from({ length: 15 }, (_, i) => ({
  id: i + 1,
  user_id: i + 1,
  user: { id: i + 1, name: ["রাহেলা বেগম", "করিম সাহেব", "সুমাইয়া খানম", "তামিম ইকবাল", "নাসরিন আক্তার"][i % 5], email: `user${i + 1}@example.com` },
  status: (["pending", "processing", "shipped", "delivered", "cancelled"] as const)[i % 5],
  total: [5500, 25000, 1200, 3500, 800, 12000, 450, 7800, 2300, 15000, 990, 4500, 6700, 33000, 1800][i],
  shipping_address: ["ঢাকা", "চট্টগ্রাম", "সিলেট", "রাজশাহী", "খুলনা"][i % 5],
  phone: `0171100000${i + 1}`,
  payment_method: i % 3 === 0 ? "bkash" : "cod",
  payment_status: i % 4 === 3 ? "paid" : "pending",
  items: [],
  created_at: new Date(Date.now() - i * 86400000).toISOString(),
}))

export default function OrdersAdminPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [viewOrder, setViewOrder] = useState<Order | null>(null)
  const [updatingId, setUpdatingId] = useState<number | null>(null)

  useEffect(() => {
    ordersApi.adminList()
      .then((res) => setOrders(res.data || MOCK_ORDERS))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = orders.filter((o) => {
    const matchSearch =
      String(o.id).includes(search) ||
      o.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.shipping_address?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === "all" || o.status === statusFilter
    return matchSearch && matchStatus
  })

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId)
    try {
      await ordersApi.updateStatus(orderId, newStatus)
    } catch {}
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus as Order["status"] } : o)),
    )
    if (viewOrder?.id === orderId) setViewOrder((prev) => prev ? { ...prev, status: newStatus as Order["status"] } : null)
    toast({ title: "অর্ডারের অবস্থা আপডেট হয়েছে" })
    setUpdatingId(null)
  }

  const totalRevenue = orders.reduce((s, o) => s + (o.status !== "cancelled" ? o.total : 0), 0)

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">অর্ডার ব্যবস্থাপনা</h1>
          <p className="text-slate-500 text-sm mt-1">
            মোট {orders.length}টি অর্ডার • মোট আয়: ৳{totalRevenue.toLocaleString()}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="অর্ডার ID / গ্রাহক খুঁজুন..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="সব অবস্থা" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">সব অবস্থা</SelectItem>
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />লোড হচ্ছে...
          </div>
        ) : (
          <Card className="border-0 shadow-sm overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">অর্ডার</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden sm:table-cell">গ্রাহক</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden md:table-cell">পেমেন্ট</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">পরিমাণ</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">অবস্থা</th>
                      <th className="text-right py-3 px-4 text-slate-500 font-medium">কার্যক্রম</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((order) => (
                      <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-mono font-medium text-slate-800">#{order.id}</p>
                          <p className="text-xs text-slate-400">{new Date(order.created_at).toLocaleDateString("bn-BD")}</p>
                        </td>
                        <td className="py-3 px-4 hidden sm:table-cell">
                          <p className="font-medium text-slate-800">{order.user?.name}</p>
                          <p className="text-xs text-slate-400">{order.shipping_address}</p>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          <Badge variant="outline" className="text-xs capitalize">{order.payment_method}</Badge>
                          <p className={`text-xs mt-0.5 ${order.payment_status === "paid" ? "text-emerald-600" : "text-orange-500"}`}>
                            {order.payment_status === "paid" ? "পরিশোধিত" : "বাকি"}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">৳{order.total.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <Select
                            value={order.status}
                            onValueChange={(v) => handleStatusChange(order.id, v)}
                            disabled={updatingId === order.id}
                          >
                            <SelectTrigger className={`h-7 text-xs w-36 border ${STATUS_COLORS[order.status] || ""}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                                <SelectItem key={k} value={k} className="text-xs">{v}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex justify-end">
                            <Button variant="ghost" size="icon" onClick={() => setViewOrder(order)} className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                              <Eye className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <ShoppingBag className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p>কোন অর্ডার পাওয়া যায়নি</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Order detail dialog */}
      <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>অর্ডার বিবরণ #{viewOrder?.id}</DialogTitle>
          </DialogHeader>
          {viewOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-lg">
                <div><p className="text-slate-500 text-xs">গ্রাহক</p><p className="font-medium">{viewOrder.user?.name}</p></div>
                <div><p className="text-slate-500 text-xs">ফোন</p><p className="font-medium">{viewOrder.phone}</p></div>
                <div><p className="text-slate-500 text-xs">ঠিকানা</p><p className="font-medium">{viewOrder.shipping_address}</p></div>
                <div><p className="text-slate-500 text-xs">পেমেন্ট</p><p className="font-medium capitalize">{viewOrder.payment_method}</p></div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">মোট</span>
                <span className="text-xl font-bold text-slate-800">৳{viewOrder.total.toLocaleString()}</span>
              </div>
              <div>
                <p className="text-slate-500 text-xs mb-2">অবস্থা পরিবর্তন করুন</p>
                <Select value={viewOrder.status} onValueChange={(v) => handleStatusChange(viewOrder.id, v)}>
                  <SelectTrigger className={`h-9 text-sm ${STATUS_COLORS[viewOrder.status] || ""}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminShell>
  )
}
