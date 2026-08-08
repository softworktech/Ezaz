"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { adminApi, type User } from "@/lib/api"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Users, Loader2 } from "lucide-react"

const MOCK_USERS: User[] = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  name: ["রাহেলা বেগম", "করিম সাহেব", "সুমাইয়া খানম", "তামিম ইকবাল", "নাসরিন আক্তার", "জামাল হোসেন", "ফাতেমা খাতুন", "রিয়াজ উদ্দিন", "মিম আক্তার", "সাইফুল ইসলাম"][i % 10],
  email: `user${i + 1}@example.com`,
  phone: `0171${String(i + 1).padStart(7, "0")}`,
  address: ["ঢাকা", "চট্টগ্রাম", "সিলেট", "রাজশাহী", "খুলনা"][i % 5],
  created_at: new Date(Date.now() - i * 86400000 * 7).toISOString(),
}))

export default function UsersAdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi
      .users()
      .then((res) => setUsers(res.data || MOCK_USERS))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false))
  }, [])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <AdminShell>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">ব্যবহারকারী ব্যবস্থাপনা</h1>
          <p className="text-slate-500 text-sm mt-1">মোট {users.length}জন নিবন্ধিত ব্যবহারকারী</p>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="নাম বা ইমেইল খুঁজুন..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">ব্যবহারকারী</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden md:table-cell">ফোন</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden lg:table-cell">ঠিকানা</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden sm:table-cell">যোগদান</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">অবস্থা</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((user) => (
                      <tr key={user.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-9 h-9">
                              <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white text-sm font-medium">
                                {user.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium text-slate-800">{user.name}</p>
                              <p className="text-xs text-slate-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell text-slate-600">{user.phone || "-"}</td>
                        <td className="py-3 px-4 hidden lg:table-cell text-slate-600">{user.address || "-"}</td>
                        <td className="py-3 px-4 hidden sm:table-cell text-slate-500 text-xs">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString("bn-BD") : "-"}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                            সক্রিয়
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p>কোন ব্যবহারকারী পাওয়া যায়নি</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminShell>
  )
}
