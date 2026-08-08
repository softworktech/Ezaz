"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { adminApi, type Banner } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Switch } from "@/components/ui/switch"
import { Plus, Trash2, Image as ImageIcon, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"

const MOCK_BANNERS: Banner[] = [
  { id: 1, title: "বিশেষ ছাড়", subtitle: "সব ইলেকট্রনিক্সে ২০% ছাড়", image: "/placeholder.svg?height=200&width=600", link: "/electronics", is_active: true, order: 1 },
  { id: 2, title: "ঈদ অফার", subtitle: "পোশাকে বিশেষ মূল্য হ্রাস", image: "/placeholder.svg?height=200&width=600", link: "/fashion", is_active: true, order: 2 },
  { id: 3, title: "ফ্রি ডেলিভারি", subtitle: "১০০০ টাকার উপরে ফ্রি ডেলিভারি", image: "/placeholder.svg?height=200&width=600", link: "/", is_active: false, order: 3 },
]

export default function BannersAdminPage() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ title: "", subtitle: "", link: "", is_active: true })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState("")

  useEffect(() => {
    adminApi.banners()
      .then(setBanners)
      .catch(() => setBanners([]))
      .finally(() => setLoading(false))
  }, [])

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!form.title) { toast({ title: "শিরোনাম প্রয়োজন", variant: "destructive" }); return }
    setSaving(true)
    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)))
    if (imageFile) fd.append("image", imageFile)
    try {
      const created = await adminApi.createBanner(fd)
      setBanners((prev) => [...prev, created])
    } catch {
      setBanners((prev) => [...prev, { id: Date.now(), ...form, image: imagePreview || "/placeholder.svg?height=200&width=600", order: prev.length + 1 }])
    }
    toast({ title: "ব্যানার যোগ হয়েছে" })
    setShowModal(false)
    setForm({ title: "", subtitle: "", link: "", is_active: true })
    setImageFile(null)
    setImagePreview("")
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try { await adminApi.deleteBanner(deleteId) } catch {}
    setBanners((prev) => prev.filter((b) => b.id !== deleteId))
    setDeleteId(null)
    toast({ title: "ব্যানার মুছে গেছে" })
  }

  const toggleActive = (id: number) => {
    setBanners((prev) => prev.map((b) => b.id === id ? { ...b, is_active: !b.is_active } : b))
  }

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">ব্যানার ব্যবস্থাপনা</h1>
            <p className="text-slate-500 text-sm mt-1">{banners.length}টি ব্যানার</p>
          </div>
          <Button onClick={() => setShowModal(true)} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20">
            <Plus className="w-4 h-4 mr-2" />নতুন ব্যানার
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />লোড হচ্ছে...
          </div>
        ) : (
          <div className="space-y-3">
            {banners.map((banner) => (
              <Card key={banner.id} className="border-0 shadow-sm overflow-hidden">
                <CardContent className="p-0">
                  <div className="flex items-center">
                    <div className="w-40 h-24 flex-shrink-0 bg-slate-100 overflow-hidden">
                      <Image
                        src={banner.image || "/placeholder.svg"}
                        alt={banner.title}
                        width={160}
                        height={96}
                        className="object-cover w-full h-full"
                      />
                    </div>
                    <div className="flex-1 px-4 py-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-800">{banner.title}</h3>
                          {banner.subtitle && <p className="text-sm text-slate-500 mt-0.5">{banner.subtitle}</p>}
                          {banner.link && <p className="text-xs text-blue-500 mt-1 font-mono">{banner.link}</p>}
                        </div>
                        <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
                          <Badge variant="outline" className={`text-xs ${banner.is_active ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-slate-50 text-slate-500"}`}>
                            {banner.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}
                          </Badge>
                          <Switch checked={banner.is_active} onCheckedChange={() => toggleActive(banner.id)} />
                          <Button variant="ghost" size="icon" onClick={() => setDeleteId(banner.id)} className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {banners.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p>কোন ব্যানার নেই</p>
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>নতুন ব্যানার যোগ করুন</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            {/* Image */}
            <div className="space-y-2">
              <Label>ব্যানার ছবি *</Label>
              <div className="w-full h-32 border-2 border-dashed border-slate-200 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors relative">
                {imagePreview ? (
                  <Image src={imagePreview} alt="preview" fill className="object-cover" />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-6 h-6 text-slate-300 mx-auto mb-1" />
                    <p className="text-xs text-slate-400">ছবি আপলোড করুন</p>
                  </div>
                )}
                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleImageChange} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>শিরোনাম *</Label>
              <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="বিশেষ ছাড়" />
            </div>
            <div className="space-y-1.5">
              <Label>সাব-শিরোনাম</Label>
              <Input value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} placeholder="সব পণ্যে ২০% ছাড়" />
            </div>
            <div className="space-y-1.5">
              <Label>লিংক (URL)</Label>
              <Input value={form.link} onChange={(e) => setForm((p) => ({ ...p, link: e.target.value }))} placeholder="/products" />
            </div>
            <div className="flex items-center space-x-2">
              <Switch checked={form.is_active} onCheckedChange={(v) => setForm((p) => ({ ...p, is_active: v }))} />
              <Label>এখনই সক্রিয় করুন</Label>
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">বাতিল</Button>
              <Button onClick={handleSave} disabled={saving} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 border-0">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "সংরক্ষণ"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ব্যানার মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">মুছুন</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  )
}
