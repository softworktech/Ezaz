"use client"

import { useEffect, useState, useCallback } from "react"
import AdminShell from "@/components/admin/AdminShell"
import { productsApi, categoriesApi, brandsApi, type Product, type Category, type Brand, STORAGE_URL } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Search, Plus, Pencil, Trash2, Package, Loader2, ImageIcon } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import Image from "next/image"

// Fallback mock products
const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: "স্মার্ট ফোন", name_en: "Smart Phone", description: "সর্বশেষ স্মার্টফোন", description_en: "Latest smartphone", price: 25000, original_price: 30000, category_id: 1, brand_id: 1, in_stock: true, stock_quantity: 50, rating: 4.5, reviews_count: 120 },
  { id: 2, name: "ল্যাপটপ", name_en: "Laptop", description: "উচ্চ কর্মক্ষমতার ল্যাপটপ", description_en: "High performance laptop", price: 55000, original_price: 60000, category_id: 1, brand_id: 2, in_stock: true, stock_quantity: 20, rating: 4.8, reviews_count: 89 },
  { id: 3, name: "পুরুষদের শার্ট", name_en: "Men's Shirt", description: "কটন শার্ট", description_en: "Cotton shirt", price: 1200, original_price: 1500, category_id: 2, brand_id: 3, in_stock: true, stock_quantity: 100, rating: 4.2, reviews_count: 45 },
  { id: 4, name: "মহিলাদের জুতা", name_en: "Women's Shoes", description: "ফ্যাশনেবল জুতা", description_en: "Fashionable shoes", price: 2500, original_price: 3000, category_id: 2, brand_id: 4, in_stock: false, stock_quantity: 0, rating: 4.0, reviews_count: 67 },
  { id: 5, name: "রান্নার বই", name_en: "Cooking Book", description: "বাংলা রেসিপি", description_en: "Bengali recipes", price: 450, original_price: 500, category_id: 3, brand_id: 5, in_stock: true, stock_quantity: 200, rating: 4.6, reviews_count: 234 },
  { id: 6, name: "হেডফোন", name_en: "Headphones", description: "উচ্চ মানের সাউন্ড", description_en: "High quality sound", price: 3500, original_price: 4000, category_id: 1, brand_id: 6, in_stock: true, stock_quantity: 35, rating: 4.7, reviews_count: 156 },
]

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "ইলেকট্রনিক্স", name_en: "Electronics", slug: "electronics" },
  { id: 2, name: "ফ্যাশন", name_en: "Fashion", slug: "fashion" },
  { id: 3, name: "বই", name_en: "Books", slug: "books" },
  { id: 4, name: "ঘর", name_en: "Home", slug: "home" },
]

const MOCK_BRANDS: Brand[] = [
  { id: 1, name: "Samsung" }, { id: 2, name: "Dell" }, { id: 3, name: "Aarong" },
  { id: 4, name: "Bata" }, { id: 5, name: "প্রথমা" }, { id: 6, name: "Sony" },
]

interface ProductForm {
  name: string; name_en: string; description: string; description_en: string
  price: string; original_price: string; category_id: string; brand_id: string
  stock_quantity: string; in_stock: boolean
}

const emptyForm: ProductForm = {
  name: "", name_en: "", description: "", description_en: "",
  price: "", original_price: "", category_id: "", brand_id: "", stock_quantity: "0", in_stock: true,
}

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [form, setForm] = useState<ProductForm>(emptyForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")

  useEffect(() => {
    Promise.all([
      productsApi.list().catch(() => ({ data: [] })),
      categoriesApi.list().catch(() => []),
      brandsApi.list().catch(() => []),
    ]).then(([p, c, b]) => {
      setProducts(p.data || [])
      setCategories(c as Category[])
      setBrands(b as Brand[])
    }).finally(() => setLoading(false))
  }, [])

  const filtered = products.filter(
    (p) =>
      (p.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
      (p.name_en?.toLowerCase() || "").includes(search.toLowerCase()),
  )

  const openAdd = () => { setForm(emptyForm); setEditProduct(null); setImageFile(null); setImagePreview(""); setShowModal(true) }

  const openEdit = (product: Product) => {
    setEditProduct(product)
    setForm({
      name: product.name || "", name_en: product.name_en || "",
      description: product.description || "", description_en: product.description_en || "",
      price: String(product.price || ""), original_price: product.original_price ? String(product.original_price) : "",
      category_id: String(product.category_id || ""), brand_id: product.brand_id ? String(product.brand_id) : "",
      stock_quantity: String(product.stock_quantity || 0), in_stock: product.in_stock,
    })
    setImagePreview(product.image || "")
    setImageFile(null)
    setShowModal(true)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category_id) {
      toast({ title: "ত্রুটি", description: "নাম, মূল্য এবং ক্যাটেগরি আবশ্যক।", variant: "destructive" })
      return
    }
    setSaving(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (typeof v === 'boolean') {
          fd.append(k, v ? "1" : "0")
        } else if (v !== "") {
          fd.append(k, String(v))
        }
      })
      if (imageFile) fd.append("image", imageFile)

      if (editProduct) {
        fd.append("_method", "PUT")
        const updated = await productsApi.update(editProduct.id, fd)
        setProducts((prev) => prev.map((p) => (p.id === editProduct.id ? { ...p, ...updated } : p)))
        toast({ title: "পণ্য আপডেট হয়েছে" })
      } else {
        const created = await productsApi.create(fd)
        setProducts((prev) => [created, ...prev])
        toast({ title: "পণ্য যোগ হয়েছে" })
      }
      setShowModal(false)
    } catch (e: any) {
      toast({ title: "ত্রুটি", description: e.message || "সংরক্ষণ করতে ব্যর্থ হয়েছে", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await productsApi.delete(deleteId)
      setProducts((prev) => prev.filter((p) => p.id !== deleteId))
      toast({ title: "পণ্য মুছে গেছে" })
    } catch (e: any) {
      toast({ title: "ত্রুটি", description: "পণ্যটি মুছতে ব্যর্থ হয়েছে", variant: "destructive" })
    } finally {
      setDeleteId(null)
    }
  }

  const f = (key: keyof ProductForm, val: string | boolean) => setForm((prev) => ({ ...prev, [key]: val }))

  return (
    <AdminShell>
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">পণ্য ব্যবস্থাপনা</h1>
            <p className="text-slate-500 text-sm mt-1">{filtered.length}টি পণ্য</p>
          </div>
          <Button onClick={openAdd} className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 border-0 shadow-lg shadow-purple-500/20">
            <Plus className="w-4 h-4 mr-2" />নতুন পণ্য যোগ করুন
          </Button>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="পণ্য খুঁজুন..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">পণ্য</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden md:table-cell">ক্যাটেগরি</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">মূল্য</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium hidden lg:table-cell">স্টক</th>
                      <th className="text-left py-3 px-4 text-slate-500 font-medium">অবস্থা</th>
                      <th className="text-right py-3 px-4 text-slate-500 font-medium">কার্যক্রম</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((product) => {
                      const cat = categories.find((c) => c.id === product.category_id)
                      return (
                        <tr key={product.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 flex-shrink-0 flex items-center justify-center">
                                {product.image ? (
                                  <Image src={`${STORAGE_URL}/${product.image}`} alt={product.name} width={40} height={40} className="object-cover" />
                                ) : (
                                  <Package className="w-5 h-5 text-slate-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-slate-800">{product.name}</p>
                                <p className="text-slate-400 text-xs">{product.name_en}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 hidden md:table-cell">
                            <Badge variant="outline" className="text-xs">{cat?.name || "-"}</Badge>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-800">৳{product.price.toLocaleString()}</p>
                            {product.original_price > product.price && (
                              <p className="text-xs text-slate-400 line-through">৳{product.original_price.toLocaleString()}</p>
                            )}
                          </td>
                          <td className="py-3 px-4 hidden lg:table-cell text-slate-600">{product.stock_quantity}</td>
                          <td className="py-3 px-4">
                            <Badge variant={product.in_stock ? "default" : "destructive"} className={`text-xs ${product.in_stock ? "bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100" : ""}`}>
                              {product.in_stock ? "স্টকে আছে" : "স্টকে নেই"}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end space-x-1">
                              <Button variant="ghost" size="icon" onClick={() => openEdit(product)} className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50">
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => setDeleteId(product.id)} className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50">
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p>কোন পণ্য পাওয়া যায়নি</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editProduct ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ করুন"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            {/* Image upload */}
            <div className="space-y-2">
              <Label>পণ্যের ছবি</Label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden bg-slate-50">
                  {imagePreview ? (
                    <Image src={imagePreview} alt="preview" width={80} height={80} className="object-cover w-full h-full" />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-300" />
                  )}
                </div>
                <label className="cursor-pointer">
                  <span className="inline-flex items-center px-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors">
                    ছবি বেছে নিন
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>বাংলা নাম *</Label>
                <Input value={form.name} onChange={(e) => f("name", e.target.value)} placeholder="পণ্যের নাম" />
              </div>
              <div className="space-y-1.5">
                <Label>English Name</Label>
                <Input value={form.name_en} onChange={(e) => f("name_en", e.target.value)} placeholder="Product name" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>মূল্য (৳) *</Label>
                <Input type="number" value={form.price} onChange={(e) => f("price", e.target.value)} placeholder="25000" />
              </div>
              <div className="space-y-1.5">
                <Label>আসল মূল্য (৳)</Label>
                <Input type="number" value={form.original_price} onChange={(e) => f("original_price", e.target.value)} placeholder="30000" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>ক্যাটেগরি *</Label>
                <Select value={form.category_id} onValueChange={(v) => f("category_id", v)}>
                  <SelectTrigger><SelectValue placeholder="বেছে নিন" /></SelectTrigger>
                  <SelectContent>{categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>ব্র্যান্ড</Label>
                <Select value={form.brand_id} onValueChange={(v) => f("brand_id", v)}>
                  <SelectTrigger><SelectValue placeholder="বেছে নিন" /></SelectTrigger>
                  <SelectContent>{brands.map((b) => <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>স্টক পরিমাণ</Label>
                <Input type="number" value={form.stock_quantity} onChange={(e) => f("stock_quantity", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>স্টকে আছে?</Label>
                <Select value={form.in_stock ? "yes" : "no"} onValueChange={(v) => f("in_stock", v === "yes")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">হ্যাঁ</SelectItem>
                    <SelectItem value="no">না</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>বাংলা বিবরণ</Label>
              <Textarea value={form.description} onChange={(e) => f("description", e.target.value)} rows={2} />
            </div>
            <div className="space-y-1.5">
              <Label>English Description</Label>
              <Textarea value={form.description_en} onChange={(e) => f("description_en", e.target.value)} rows={2} />
            </div>

            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">বাতিল</Button>
              <Button onClick={handleSave} disabled={saving} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 border-0">
                {saving ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />সংরক্ষণ হচ্ছে...</> : "সংরক্ষণ করুন"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>পণ্য মুছবেন?</AlertDialogTitle>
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
