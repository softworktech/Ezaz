"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { productsApi, cartApi, STORAGE_URL } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { ShoppingCart, Star, ArrowLeft, Heart, Package, Truck, Shield } from "lucide-react"

export default function ProductDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [addingToCart, setAddingToCart] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const { addToCart } = useCartStore()

  useEffect(() => {
    const id = params?.id
    if (!id) return
    productsApi.get(Number(id))
      .then(p => setProduct(p))
      .catch(() => toast({ title: "পণ্য পাওয়া যায়নি", variant: "destructive" }))
      .finally(() => setLoading(false))
  }, [params?.id])

  const handleAddToCart = async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adelex_token") : null
    if (!token) {
      toast({ title: "লগইন করুন", description: "কার্টে যোগ করতে লগইন করতে হবে", variant: "destructive" })
      return
    }
    setAddingToCart(true)
    try {
      await cartApi.add(product.id, quantity)
      toast({ title: "✅ কার্টে যোগ হয়েছে!", description: product.name })
    } catch {
      toast({ title: "সমস্যা হয়েছে", variant: "destructive" })
    } finally {
      setAddingToCart(false)
    }
  }

  const imageUrl = product?.image
    ? product.image.startsWith("http")
      ? product.image
      : `${STORAGE_URL}/${product.image}`
    : "/placeholder.svg?height=500&width=500"

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">লোড হচ্ছে...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-4">
        <Package className="w-16 h-16 text-gray-400" />
        <h2 className="text-xl font-semibold text-gray-700">পণ্য পাওয়া যায়নি</h2>
        <Button onClick={() => router.push("/")} variant="outline">
          <ArrowLeft className="w-4 h-4 mr-2" /> হোমে ফিরুন
        </Button>
      </div>
    )
  }

  const rating = Number(product.rating) || 0
  const discount = product.original_price && product.price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-semibold text-gray-800 truncate">{product.name}</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-2xl shadow-sm overflow-hidden">
          {/* Image */}
          <div className="relative aspect-square bg-gray-100">
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              className="object-contain p-4"
              unoptimized
              onError={(e: any) => { e.currentTarget.src = "/placeholder.svg?height=500&width=500" }}
            />
            {discount > 0 && (
              <Badge className="absolute top-4 left-4 bg-red-500 text-white text-sm px-2 py-1">
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col gap-4">
            {/* Brand & Category */}
            <div className="flex gap-2 flex-wrap">
              {product.brand && (
                <Badge variant="outline" className="text-xs">{product.brand?.name || product.brand}</Badge>
              )}
              {product.category && (
                <Badge variant="outline" className="text-xs text-blue-600 border-blue-200">
                  {product.category?.name || product.category}
                </Badge>
              )}
            </div>

            {/* Name */}
            <h2 className="text-2xl font-bold text-gray-900">{product.name}</h2>
            {product.name_en && <p className="text-gray-500 text-sm">{product.name_en}</p>}

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex">
                {[1,2,3,4,5].map(i => (
                  <Star key={i} className={`w-4 h-4 ${i <= Math.round(rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
                ))}
              </div>
              <span className="text-sm text-gray-600">({product.reviews_count || 0} রিভিউ)</span>
              <span className="text-sm font-medium text-orange-600">{rating.toFixed(1)}</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-orange-600">৳{Number(product.price).toLocaleString()}</span>
              {product.original_price && Number(product.original_price) > Number(product.price) && (
                <span className="text-lg text-gray-400 line-through">৳{Number(product.original_price).toLocaleString()}</span>
              )}
              {discount > 0 && (
                <span className="text-green-600 font-semibold text-sm">{discount}% ছাড়</span>
              )}
            </div>

            {/* Stock */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${product.in_stock ? "bg-green-500" : "bg-red-500"}`} />
              <span className={`text-sm font-medium ${product.in_stock ? "text-green-700" : "text-red-700"}`}>
                {product.in_stock ? `স্টকে আছে (${product.stock_quantity} টি)` : "স্টকে নেই"}
              </span>
            </div>

            {/* Description */}
            {(product.description || product.description_en) && (
              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-800 mb-2">বিবরণ</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{product.description || product.description_en}</p>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-gray-700">পরিমাণ:</span>
              <div className="flex items-center border rounded-lg overflow-hidden">
                <button
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 font-bold"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                >-</button>
                <span className="px-4 py-2 font-semibold">{quantity}</span>
                <button
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 font-bold"
                  onClick={() => setQuantity(q => Math.min(product.stock_quantity || 99, q + 1))}
                >+</button>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 mt-2">
              <Button
                className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                disabled={!product.in_stock || addingToCart}
                onClick={handleAddToCart}
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                {addingToCart ? "যোগ হচ্ছে..." : "কার্টে যোগ করুন"}
              </Button>
              <Button variant="outline" size="icon">
                <Heart className="w-4 h-4 text-red-500" />
              </Button>
            </div>

            {/* Features */}
            <div className="border-t pt-4 grid grid-cols-3 gap-3">
              <div className="flex flex-col items-center text-center gap-1">
                <Truck className="w-5 h-5 text-orange-500" />
                <span className="text-xs text-gray-600">দ্রুত ডেলিভারি</span>
              </div>
              <div className="flex flex-col items-center text-center gap-1">
                <Shield className="w-5 h-5 text-orange-500" />
                <span className="text-xs text-gray-600">মানের গ্যারান্টি</span>
              </div>
              <div className="flex flex-col items-center text-center gap-1">
                <Package className="w-5 h-5 text-orange-500" />
                <span className="text-xs text-gray-600">সহজ রিটার্ন</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
