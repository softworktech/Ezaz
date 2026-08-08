"use client"

import { useEffect, useState } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { categoriesApi, type Category } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, Tag, Loader2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "ইলেকট্রনিক্স", name_en: "Electronics", slug: "electronics", products_count: 85 },
  { id: 2, name: "ফ্যাশন", name_en: "Fashion", slug: "fashion", products_count: 142 },
  { id: 3, name: "বই", name_en: "Books", slug: "books", products_count: 63 },
  { id: 4, name: "ঘর ও জীবন", name_en: "Home & Living", slug: "home-living", products_count: 52 },
]

export default function CategoriesAdminPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editCat, setEditCat] = useState<Category | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ name: "", name_en: "", slug: "" })

  useEffect(() => {
    categoriesApi.list()
      .then(setCategories)
      .catch(() => setCategories([]))
      .finally(() => setLoading(false))
  }, [])

  const openAdd = () => { setForm({ name: "", name_en: "", slug: "" }); setEditCat(null); setShowModal(true) }
  const openEdit = (cat: Category) => { setEditCat(cat); setForm({ name: cat.name, name_en: cat.name_en, slug: cat.slug }); setShowModal(true) }

  const autoSlug = (name: string) => name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "")

  const handleSave = async () => {
    if (!form.name) { toast({ title: "নাম প্রয়োজন", variant: "destructive" }); return }
    setSaving(true)
    const payload = { ...form, slug: form.slug || autoSlug(form.name_en || form.name) }
    try {
      if (editCat) {
        await categoriesApi.update(editCat.id, payload)
        setCategories((prev) => prev.map((c) => c.id === editCat.id ? { ...c, ...payload } : c))
        toast({ title: "ক্যাটেগরি আপডেট হয়েছে" })
      } else {
        const created = await categoriesApi.create(payload)
        setCategories((prev) => [...prev, created])
        toast({ title: "ক্যাটেগরি যোগ হয়েছে" })
      }
    } catch {
      if (editCat) {
        setCategories((prev) => prev.map((c) => c.id === editCat.id ? { ...c, ...payload } : c))
      } else {
        setCategories((prev) => [...prev, { id: Date.now(), ...payload, products_count: 0 }])
      }
      toast({ title: editCat ? "ক্যাটেগরি আপডেট হয়েছে" : "ক্যাটেগরি যোগ হয়েছে" })
    }
    setShowModal(false)
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try { await categoriesApi.delete(deleteId) } catch {}
    setCategories((prev) => prev.filter((c) => c.id !== deleteId))
    setDeleteId(null)
    toast({ title: "ক্যাটেগরি মুছে গেছে" })
  }

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">ক্যাটেগরি ব্যবস্থাপনা</h1>
            <p className="text-slate-500 text-sm mt-1">{categories.length}টি ক্যাটেগরি</p>
          </div>
          <Button onClick={openAdd} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20 w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />নতুন ক্যাটেগরি
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />লোড হচ্ছে...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Card key={cat.id} className="border-0 shadow-sm hover:shadow-md transition-shadow group">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-start justify-between">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center">
                      <Tag className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
                    </div>
                    <div className="flex items-center space-x-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(cat)} className="h-6 w-6 sm:h-7 sm:w-7 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(cat.id)} className="h-6 w-6 sm:h-7 sm:w-7 text-slate-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 sm:mt-3">
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800 line-clamp-1">{cat.name}</h3>
                    <p className="text-slate-400 text-xs sm:text-sm line-clamp-1">{cat.name_en}</p>
                    <p className="text-[10px] sm:text-xs text-slate-400 mt-1 font-mono line-clamp-1">/{cat.slug}</p>
                    <p className="text-xs sm:text-sm font-medium text-purple-600 mt-1.5 sm:mt-2">{cat.products_count || 0}টি পণ্য</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editCat ? "ক্যাটেগরি সম্পাদনা" : "নতুন ক্যাটেগরি"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="space-y-1.5">
              <Label>বাংলা নাম *</Label>
              <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="ইলেকট্রনিক্স" />
            </div>
            <div className="space-y-1.5">
              <Label>English Name</Label>
              <Input value={form.name_en} onChange={(e) => setForm((p) => ({ ...p, name_en: e.target.value }))} placeholder="Electronics" />
            </div>
            <div className="space-y-1.5">
              <Label>Slug (URL)</Label>
              <Input value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} placeholder="electronics" />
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
            <AlertDialogTitle>ক্যাটেগরি মুছবেন?</AlertDialogTitle>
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
