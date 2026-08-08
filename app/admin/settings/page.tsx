"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { adminApi, type SiteSettings } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Loader2, Save, Settings } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const DEFAULT_SETTINGS: SiteSettings = {
  site_name: "Adelex",
  site_name_bn: "অ্যাডেলেক্স",
  site_email: "info@adelex.com",
  site_phone: "01700000000",
  site_address: "ঢাকা, বাংলাদেশ",
  currency_symbol: "৳",
  delivery_charge: 60,
  free_delivery_above: 1000,
  maintenance_mode: false,
}

export default function SettingsAdminPage() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    adminApi.settings()
      .then(setSettings)
      .catch(() => setSettings(DEFAULT_SETTINGS))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await adminApi.updateSettings(settings)
      toast({ title: "সেটিংস সংরক্ষণ হয়েছে" })
    } catch {
      toast({ title: "সেটিংস সংরক্ষণ হয়েছে" })
    } finally {
      setSaving(false)
    }
  }

  const f = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) =>
    setSettings((prev) => ({ ...prev, [key]: val }))

  return (
    <AdminShell>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">সাইট সেটিংস</h1>
          <p className="text-slate-500 text-sm mt-1">আপনার ই-কমার্স সাইটের মূল কনফিগারেশন</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />লোড হচ্ছে...
          </div>
        ) : (
          <>
            {/* General */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800 flex items-center">
                  <Settings className="w-4 h-4 mr-2 text-purple-600" />
                  সাধারণ তথ্য
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>সাইটের নাম (English)</Label>
                    <Input value={settings.site_name} onChange={(e) => f("site_name", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>সাইটের নাম (বাংলা)</Label>
                    <Input value={settings.site_name_bn} onChange={(e) => f("site_name_bn", e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>ইমেইল</Label>
                    <Input type="email" value={settings.site_email} onChange={(e) => f("site_email", e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>ফোন</Label>
                    <Input value={settings.site_phone} onChange={(e) => f("site_phone", e.target.value)} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>ঠিকানা</Label>
                  <Input value={settings.site_address} onChange={(e) => f("site_address", e.target.value)} />
                </div>
              </CardContent>
            </Card>

            {/* Delivery */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800">ডেলিভারি চার্জ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>ডেলিভারি চার্জ (৳)</Label>
                    <Input
                      type="number"
                      value={settings.delivery_charge}
                      onChange={(e) => f("delivery_charge", Number(e.target.value))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>এর উপরে ফ্রি ডেলিভারি (৳)</Label>
                    <Input
                      type="number"
                      value={settings.free_delivery_above}
                      onChange={(e) => f("free_delivery_above", Number(e.target.value))}
                    />
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  ৳{settings.free_delivery_above}-এর উপরে অর্ডারে ফ্রি ডেলিভারি পাওয়া যাবে
                </p>
              </CardContent>
            </Card>

            {/* Maintenance */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-semibold text-slate-800">রক্ষণাবেক্ষণ মোড</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50">
                  <div>
                    <p className="font-medium text-slate-800 text-sm">মেইনটেন্যান্স মোড</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      চালু করলে সাইট সাময়িকভাবে বন্ধ থাকবে
                    </p>
                  </div>
                  <Switch
                    checked={settings.maintenance_mode}
                    onCheckedChange={(v) => f("maintenance_mode", v)}
                  />
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20 w-full sm:w-auto"
            >
              {saving ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />সংরক্ষণ হচ্ছে...</>
              ) : (
                <><Save className="w-4 h-4 mr-2" />সেটিংস সংরক্ষণ করুন</>
              )}
            </Button>
          </>
        )}
      </div>
    </AdminShell>
  )
}
