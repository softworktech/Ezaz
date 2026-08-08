"use client"
import { useState, useEffect } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Plus, Pencil, Trash2, Tag, Loader2, Image as ImageIcon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { brandsApi, Brand, STORAGE_URL } from "@/lib/api"
import Image from "next/image"

export default function AdminBrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editBrand, setEditBrand] = useState<Brand | null>(null)
  const [form, setForm] = useState({ name: "" })
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    brandsApi.list()
      .then(setBrands)
      .catch(() => toast({ title: "ব্র্যান্ড লোড করতে সমস্যা হয়েছে", variant: "destructive" }))
      .finally(() => setLoading(false))
  }, [])

  const openAdd = () => { 
    setForm({ name: "" }); 
    setLogoFile(null);
    setEditBrand(null); 
    setShowModal(true) 
  }
  
  const openEdit = (brand: Brand) => { 
    setEditBrand(brand); 
    setForm({ name: brand.name }); 
    setLogoFile(null);
    setShowModal(true) 
  }

  const handleSave = async () => {
    if (!form.name) { toast({ title: "নাম প্রয়োজন", variant: "destructive" }); return }
    setSaving(true)
    
    const fd = new FormData()
    fd.append("name", form.name)
    if (logoFile) {
      fd.append("logo", logoFile)
    }

    try {
      if (editBrand) {
        fd.append("_method", "PUT")
        const updated = await brandsApi.update(editBrand.id, fd)
        setBrands((prev) => prev.map((b) => b.id === editBrand.id ? { ...b, ...updated } : b))
        toast({ title: "ব্র্যান্ড আপডেট হয়েছে" })
      } else {
        const created = await brandsApi.create(fd)
        setBrands((prev) => [...prev, created])
        toast({ title: "ব্র্যান্ড যোগ হয়েছে" })
      }
      setShowModal(false)
    } catch (e: any) {
      toast({ title: "ত্রুটি হয়েছে", description: e.message, variant: "destructive" })
    }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try { 
      await brandsApi.delete(deleteId) 
      setBrands((prev) => prev.filter((b) => b.id !== deleteId))
      toast({ title: "ব্র্যান্ড মুছে গেছে" })
    } catch {
      toast({ title: "ত্রুটি হয়েছে", variant: "destructive" })
    }
    setDeleteId(null)
  }

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">ব্র্যান্ড ব্যবস্থাপনা</h1>
            <p className="text-slate-500 text-sm mt-1">{brands.length}টি ব্র্যান্ড</p>
          </div>
          <Button onClick={openAdd} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20 w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />নতুন ব্র্যান্ড
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin mr-2" />লোড হচ্ছে...
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {brands.map((brand) => (
              <Card key={brand.id} className="border-0 shadow-sm hover:shadow-md transition-shadow group">
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-start justify-between">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden relative">
                      {brand.logo ? (
                        <Image src={`${STORAGE_URL}/${brand.logo}`} alt={brand.name} fill className="object-cover" />
                      ) : (
                        <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="flex items-center space-x-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(brand)} className="h-6 w-6 sm:h-7 sm:w-7 text-slate-400 hover:text-blue-600 hover:bg-blue-50">
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => setDeleteId(brand.id)} className="h-6 w-6 sm:h-7 sm:w-7 text-slate-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3">
                    <h3 className="font-semibold text-sm sm:text-base text-slate-800 line-clamp-1">{brand.name}</h3>
                    <p className="text-xs sm:text-sm font-medium text-purple-600 mt-1.5 sm:mt-2">{(brand as any).products_count || 0}টি পণ্য</p>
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
            <DialogTitle>{editBrand ? "ব্র্যান্ড সম্পাদনা" : "নতুন ব্র্যান্ড"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label>নাম *</Label>
              <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} placeholder="Samsung, Apple..." />
            </div>
            
            <div className="space-y-1.5">
              <Label>লোগো (ঐচ্ছিক)</Label>
              <div className="flex items-center gap-2">
                <Button variant="outline" className="w-full relative overflow-hidden" type="button">
                  <ImageIcon className="w-4 h-4 mr-2" />
                  {logoFile ? logoFile.name : "লোগো নির্বাচন করুন"}
                  <input
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                  />
                </Button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">বাতিল</Button>
              <Button onClick={handleSave} disabled={saving} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 border-0 text-white">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : "সংরক্ষণ"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ব্র্যান্ড মুছবেন?</AlertDialogTitle>
            <AlertDialogDescription>এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>বাতিল</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">মুছুন</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminShell>
  )
}
