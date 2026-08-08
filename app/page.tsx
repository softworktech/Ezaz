"use client"

import { DialogTrigger } from "@/components/ui/dialog"

import { useState, useMemo, useEffect } from "react"
import { useRouter } from "next/navigation"
import { productsApi, categoriesApi, brandsApi, authApi, cartApi, ordersApi, setToken, STORAGE_URL } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"
import {
  ShoppingCart,
  User,
  Search,
  Filter,
  Heart,
  Star,
  Plus,
  Minus,
  Moon,
  Sun,
  Menu,
  X,
  Edit,
  Save,
  Camera,
  SlidersHorizontal,
  Tag,
  DollarSign,
} from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/hooks/use-toast"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"

// Dummy product data
export default function EcommercePage() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [brands, setBrands] = useState<any[]>([])
  
  const { items: cartItems, fetchCart, addToCart: storeAddToCart, removeFromCart: storeRemoveFromCart, updateQuantity: storeUpdateQuantity, clearCart, resetCartLocal } = useCartStore()

  useEffect(() => {
    
    // Check auth status
    if (typeof window !== 'undefined' && localStorage.getItem('adelex_token')) {
      authApi.profile().then(user => {
        setIsLoggedIn(true)
        setUser(user)
        setUserProfile({
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          address: user.address || '',
          bio: user.bio || '',
          avatar: user.avatar || ''
        })
        fetchCart()
      }).catch((error: any) => {
        if (error.message === "Unauthenticated.") {
          setToken(null)
        }
      })
    }
    productsApi.list().then(res => {
      setProducts(res.data.map(p => ({
        id: p.id,
        name: p.name,
        nameEn: p.name_en,
        price: p.price,
        originalPrice: p.original_price,
        category: p.category?.slug || 'other',
        brand: p.brand?.name || '',
        rating: p.rating || 0,
        reviews: p.reviews_count || 0,
        image: p.image ? `${STORAGE_URL}/${p.image}` : "/placeholder.svg?height=300&width=300",
        inStock: p.in_stock,
        description: p.description,
        descriptionEn: p.description_en,
      })))
    }).catch(console.error)

    categoriesApi.list().then(res => {
      setCategories(res.map(c => ({
        id: c.slug,
        name: c.name,
        nameEn: c.name_en,
        icon: 'Tag'
      })))
    }).catch(console.error)

    brandsApi.list().then(res => {
      setBrands(res.map(b => b.name))
    }).catch(console.error)

    fetchCart()
  }, [])

  const [language, setLanguage] = useState<"bn" | "en">("bn")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return !!localStorage.getItem('adelex_token')
    }
    return false
  })
  const [user, setUser] = useState<{ name: string; email: string } | null>(null)
  // const [cart, setCart] = useState<{ id: number; quantity: number }[]>([])
  const [wishlist, setWishlist] = useState<number[]>([])

  const [darkMode, setDarkMode] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeIconFilter, setActiveIconFilter] = useState<string | null>(null)
  const [showProfile, setShowProfile] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [userProfile, setUserProfile] = useState({
    name: "ব্যবহারকারী",
    email: "",
    phone: "",
    address: "",
    bio: "",
    avatar: "/placeholder.svg?height=100&width=100",
  })

  // Filter states
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedBrands, setSelectedBrands] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState([0, 100000])
  const [sortBy, setSortBy] = useState("featured")
  const [showInStockOnly, setShowInStockOnly] = useState(false)

  // Login/Signup form states
  const [loginForm, setLoginForm] = useState({ email: "", password: "" })
  const [signupForm, setSignupForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [showLoginDialog, setShowLoginDialog] = useState(false)
  const [isSignupMode, setIsSignupMode] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)

  const texts = {
    bn: {
      title: "Adelex",
      search: "পণ্য খুঁজুন...",
      login: "লগইন",
      logout: "লগআউট",
      cart: "কার্ট",
      wishlist: "পছন্দের তালিকা",
      filters: "ফিল্টার",
      categories: "ক্যাটেগরি",
      brands: "ব্র্যান্ড",
      priceRange: "দামের পরিসর",
      inStockOnly: "শুধু স্টকে আছে",
      sortBy: "সাজান",
      featured: "বৈশিষ্ট্যযুক্ত",
      priceLowHigh: "দাম: কম থেকে বেশি",
      priceHighLow: "দাম: বেশি থেকে কম",
      rating: "রেটিং",
      addToCart: "কার্টে যোগ করুন",
      addToWishlist: "পছন্দের তালিকায় যোগ করুন",
      outOfStock: "স্টকে নেই",
      reviews: "রিভিউ",
      loginRequired: "কার্টে যোগ করতে লগইন করুন",
      email: "ইমেইল",
      password: "পাসওয়ার্ড",
      loginButton: "লগইন করুন",
      welcome: "স্বাগতম",
      total: "মোট",
      quantity: "পরিমাণ",
      remove: "সরান",
      profile: "প্রোফাইল",
      editProfile: "প্রোফাইল সম্পাদনা",
      saveProfile: "সংরক্ষণ করুন",
      name: "নাম",
      phone: "ফোন",
      address: "ঠিকানা",
      bio: "পরিচিতি",
      darkMode: "ডার্ক মোড",
      lightMode: "লাইট মোড",
      hideSidebar: "সাইডবার লুকান",
      showSidebar: "সাইডবার দেখান",
      favoriteAdded: "পছন্দের তালিকায় যোগ হয়েছে",
      favoriteRemoved: "পছন্দের তালিকা থেকে সরানো হয়েছে",
      profileUpdated: "প্রোফাইল আপডেট হয়েছে",
      orders: "অর্ডার",
      settings: "সেটিংস",
      productsFound: "টি পণ্য পাওয়া গেছে",
      clearFilters: "ফিল্টার পরিষ্কার করুন",
      applyFilters: "ফিল্টার প্রয়োগ করুন",
    },
    en: {
      title: "Adelex",
      search: "Search products...",
      login: "Login",
      logout: "Logout",
      cart: "Cart",
      wishlist: "Wishlist",
      filters: "Filters",
      categories: "Categories",
      brands: "Brands",
      priceRange: "Price Range",
      inStockOnly: "In Stock Only",
      sortBy: "Sort By",
      featured: "Featured",
      priceLowHigh: "Price: Low to High",
      priceHighLow: "Price: High to Low",
      rating: "Rating",
      addToCart: "Add to Cart",
      addToWishlist: "Add to Wishlist",
      outOfStock: "Out of Stock",
      reviews: "Reviews",
      loginRequired: "Login to add to cart",
      email: "Email",
      password: "Password",
      loginButton: "Login",
      welcome: "Welcome",
      total: "Total",
      quantity: "Quantity",
      remove: "Remove",
      profile: "Profile",
      editProfile: "Edit Profile",
      saveProfile: "Save Profile",
      name: "Name",
      phone: "Phone",
      address: "Address",
      bio: "Bio",
      darkMode: "Dark Mode",
      lightMode: "Light Mode",
      hideSidebar: "Hide Sidebar",
      showSidebar: "Show Sidebar",
      favoriteAdded: "Added to favorites",
      favoriteRemoved: "Removed from favorites",
      profileUpdated: "Profile updated",
      orders: "Orders",
      settings: "Settings",
      productsFound: " products found",
      clearFilters: "Clear Filters",
      applyFilters: "Apply Filters",
    },
  }

  const t = texts[language]

  // Filter products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const matchesSearch =
          language === "bn"
            ? (product.name?.toLowerCase() || "").includes(searchQuery.toLowerCase())
            : (product.nameEn?.toLowerCase() || "").includes(searchQuery.toLowerCase())

        const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(product.category)
        const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(product.brand)
        const productPrice = Number(product.price) || 0
        const matchesPrice = productPrice >= priceRange[0] && productPrice <= priceRange[1]
        const matchesStock = !showInStockOnly || product.inStock

        return matchesSearch && matchesCategory && matchesBrand && matchesPrice && matchesStock
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "priceLowHigh":
            return Number(a.price) - Number(b.price)
          case "priceHighLow":
            return Number(b.price) - Number(a.price)
          case "rating":
            return b.rating - a.rating
          default:
            return 0
        }
      })
  }, [products, searchQuery, selectedCategories, selectedBrands, priceRange, showInStockOnly, sortBy, language])

  const handleLogin = async () => {
    if (loginForm.email && loginForm.password) {
      try {
        setAuthLoading(true)
        const res = await authApi.login(loginForm.email, loginForm.password)
        setToken(res.token)
        setIsLoggedIn(true)
        setUser(res.user)
        setUserProfile((prev) => ({ ...prev, 
            name: res.user.name,
            email: res.user.email,
            phone: res.user.phone || '',
            address: res.user.address || '',
            bio: res.user.bio || '',
            avatar: res.user.avatar || ''
 }))
        setShowLoginDialog(false)
        setLoginForm({ email: "", password: "" })
        await fetchCart() // Fetch the cart for the logged in user
        toast({
          title: language === "bn" ? "সফলভাবে লগইন হয়েছে" : "Login Successful",
          description: language === "bn" ? "আপনি সফলভাবে লগইন করেছেন।" : "You have logged in successfully.",
        })
      } catch (error: any) {
        toast({
          title: language === "bn" ? "ত্রুটি" : "Error",
          description: error.message || "লগইন ব্যর্থ হয়েছে।",
          variant: "destructive",
        })
      } finally {
        setAuthLoading(false)
      }
    }
  }

  const handleSignup = async () => {
    if (signupForm.name && signupForm.email && signupForm.password && signupForm.confirmPassword) {
      if (signupForm.password !== signupForm.confirmPassword) {
        toast({
          title: language === "bn" ? "পাসওয়ার্ড মিলছে না" : "Password mismatch",
          description: language === "bn" ? "পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড একই হতে হবে।" : "Passwords must match.",
          variant: "destructive",
        })
        return
      }

      try {
        setAuthLoading(true)
        const res = await authApi.register(signupForm.name, signupForm.email, signupForm.password, signupForm.confirmPassword)
        setToken(res.token)
        setIsLoggedIn(true)
        setUser(res.user)
        setUserProfile((prev) => ({ ...prev, 
            name: res.user.name,
            email: res.user.email,
            phone: res.user.phone || '',
            address: res.user.address || '',
            bio: res.user.bio || '',
            avatar: res.user.avatar || ''
 }))
        setShowLoginDialog(false)
        setSignupForm({ name: "", email: "", password: "", confirmPassword: "" })
        setIsSignupMode(false)
        await fetchCart()
        toast({
          title: language === "bn" ? "অ্যাকাউন্ট তৈরি হয়েছে" : "Account Created",
          description: language === "bn" ? "আপনার অ্যাকাউন্ট সফলভাবে তৈরি হয়েছে।" : "Account created successfully.",
        })
      } catch (error: any) {
        toast({
          title: language === "bn" ? "ত্রুটি" : "Error",
          description: error.message || "অ্যাকাউন্ট তৈরি করা যায়নি।",
          variant: "destructive",
        })
      } finally {
        setAuthLoading(false)
      }
    }
  }

  const handleCheckout = async () => {
    if (!isLoggedIn) {
      toast({
        title: language === "bn" ? "লগইন প্রয়োজন" : "Login Required",
        description: language === "bn" ? "অর্ডার করতে লগইন করুন" : "Please login to checkout",
        variant: "destructive",
      })
      return
    }
    if (cartItems.length === 0) return
    
    try {
      await ordersApi.place({
        shipping_address: userProfile.address || "Dhaka, Bangladesh",
        phone: userProfile.phone || "01700000000",
        payment_method: "cod"
      })
      await clearCart()
      toast({
        title: language === "bn" ? "অর্ডার সম্পন্ন" : "Order Placed",
        description: language === "bn" ? "আপনার অর্ডার সফলভাবে সম্পন্ন হয়েছে" : "Order placed successfully!",
      })
    } catch (e: any) {
      toast({
        title: language === "bn" ? "ত্রুটি" : "Error",
        description: e.message || "Checkout failed",
        variant: "destructive",
      })
    }
  }

  const handleLogout = async () => {
    try {
      await authApi.logout()
    } catch (e) {
      // Ignore errors on logout
    }
    setToken(null)
    setIsLoggedIn(false)
    setUser(null)
    resetCartLocal()
    toast({
      title: language === "bn" ? "লগআউট হয়েছে" : "Logged Out",
      description: language === "bn" ? "আপনি সফলভাবে লগআউট করেছেন।" : "You have successfully logged out.",
    })
  }

  const addToCart = async (productId: number) => {
    if (!isLoggedIn) {
      toast({
        title: "লগইন প্রয়োজন",
        description: t.loginRequired,
        variant: "destructive",
      })
      return
    }

    const product = products.find((p) => p.id === productId)
    if (product) {
      await storeAddToCart({ id: product.id, name: product.name } as any, 1)
    }
  }

  const removeFromCart = async (productId: number) => {
    await storeRemoveFromCart(productId)
  }

  const updateCartQuantity = async (productId: number, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(productId)
      return
    }
    await storeUpdateQuantity(productId, quantity)
  }

  const toggleWishlist = (productId: number) => {
    const product = products.find((p) => p.id === productId)
    if (wishlist.includes(productId)) {
      setWishlist(wishlist.filter((id) => id !== productId))
      toast({
        title: t.favoriteRemoved,
        description: `${language === "bn" ? product?.name : product?.nameEn} ${t.favoriteRemoved}`,
      })
    } else {
      setWishlist([...wishlist, productId])
      toast({
        title: t.favoriteAdded,
        description: `${language === "bn" ? product?.name : product?.nameEn} ${t.favoriteAdded}`,
      })
    }
  }

  const cartTotal = cartItems.reduce((total, item) => {
    return total + (item.product?.price || 0) * item.quantity
  }, 0)

  const cartItemsCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle("dark")
  }

  const saveProfile = () => {
    setUser({ name: userProfile.name, email: userProfile.email })
    setEditingProfile(false)
    toast({
      title: t.profileUpdated,
      description: "আপনার প্রোফাইল সফলভাবে আপডেট হয়েছে।",
    })
  }

  const clearAllFilters = () => {
    setSelectedCategories([])
    setSelectedBrands([])
    setPriceRange([0, 100000])
    setShowInStockOnly(false)
    setSearchQuery("")
    toast({
      title: "ফিল্টার পরিষ্কার করা হয়েছে",
      description: "সব ফিল্টার রিসেট করা হয়েছে।",
    })
  }

  const handleIconFilterClick = (filterType: string) => {
    if (activeIconFilter === filterType) {
      setActiveIconFilter(null)
    } else {
      setActiveIconFilter(filterType)
    }
  }

  return (
    <div
      className={`min-h-screen transition-colors duration-300 ${darkMode ? "dark bg-gray-900" : "bg-gradient-to-br from-blue-50 to-indigo-100"}`}
    >
      {/* Header - Mobile Optimized */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border-b shadow-sm">
        <div className="container mx-auto px-2 sm:px-4 py-3 sm:py-4">
          {/* Mobile Header */}
          <div className="flex items-center justify-between lg:hidden">
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="h-8 w-8"
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center space-x-2">
              <Select value={language} onValueChange={(value: "bn" | "en") => setLanguage(value)}>
                <SelectTrigger className="w-16 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bn">বাং</SelectItem>
                  <SelectItem value="en">EN</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="h-8 w-8">
                {darkMode ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
              </Button>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-8 w-8">
                    <ShoppingCart className="h-4 w-4" />
                    {cartItemsCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs">
                        {cartItemsCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-80">
                  <SheetHeader>
                    <SheetTitle>{t.cart}</SheetTitle>
                    <SheetDescription>আপনার কার্টে {cartItemsCount}টি পণ্য আছে</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                    {cartItems.map((item) => {
                      const product = products.find((p) => p.id === item.id)
                      if (!product) return null

                      return (
                        <div key={item.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={language === "bn" ? product.name : product.nameEn}
                            width={50}
                            height={50}
                            className="rounded-md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm truncate">
                              {language === "bn" ? product.name : product.nameEn}
                            </h4>
                            <p className="text-xs text-gray-600">৳{product.price}</p>
                            <div className="flex items-center space-x-1 mt-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                                className="h-6 w-6 p-0"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="px-2 text-sm">{item.quantity}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                                className="h-6 w-6 p-0"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeFromCart(item.id)}
                            className="h-8 px-2"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      )
                    })}
                    {cartItems.length === 0 && <p className="text-center text-gray-500 py-8">আপনার কার্ট খালি</p>}
                    {cartItems.length > 0 && (
                      <div className="border-t pt-4 sticky bottom-0 bg-white dark:bg-gray-800">
                        <div className="flex justify-between items-center font-bold text-lg mb-3">
                          <span>{t.total}:</span>
                          <span>৳{cartTotal}</span>
                        </div>
                        <Button className="w-full" size="lg" onClick={handleCheckout}>
                          চেকআউট করুন
                        </Button>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-8 w-8">
                    <Heart className="h-4 w-4" />
                    {wishlist.length > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs">
                        {wishlist.length}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-80">
                  <SheetHeader>
                    <SheetTitle>{t.wishlist}</SheetTitle>
                    <SheetDescription>আপনার পছন্দের তালিকায় {wishlist.length}টি পণ্য আছে</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2">
                    {wishlist.map((productId) => {
                      const product = products.find((p) => p.id === productId)
                      if (!product) return null

                      return (
                        <div key={productId} className="flex items-center space-x-3 p-3 border rounded-lg">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={language === "bn" ? product.name : product.nameEn}
                            width={50}
                            height={50}
                            className="rounded-md"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm truncate">
                              {language === "bn" ? product.name : product.nameEn}
                            </h4>
                            <p className="text-xs text-gray-600">৳{product.price}</p>
                            {product.originalPrice > product.price && (
                              <p className="text-xs text-gray-500 line-through">৳{product.originalPrice}</p>
                            )}
                            <div className="flex items-center mt-1">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-3 w-3 ${
                                      i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-gray-600 ml-1">({product.reviews})</span>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-1">
                            <Button
                              size="sm"
                              onClick={() => addToCart(productId)}
                              disabled={!product.inStock}
                              className="text-xs h-7 px-2"
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              কার্ট
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => toggleWishlist(productId)}
                              className="text-xs h-7 px-2"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                    {wishlist.length === 0 && (
                      <div className="text-center py-8">
                        <Heart className="h-12 w-12 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500 text-sm">আপনার পছন্দের তালিকা খালি</p>
                        <p className="text-xs text-gray-400 mt-2">পণ্যের হার্ট আইকনে ক্লিক করে পছন্দের তালিকায় যোগ করুন</p>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              {mounted ? (
                isLoggedIn ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <User className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setShowProfile(true)}>
                        <User className="h-4 w-4 mr-2" />
                        {t.profile}
                      </DropdownMenuItem>
                      <DropdownMenuItem>{t.orders}</DropdownMenuItem>
                      <DropdownMenuItem>{t.settings}</DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>{t.logout}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button size="sm" className="h-8 px-3 text-xs" onClick={() => setShowLoginDialog(true)}>
                    {t.login}
                  </Button>
                )
              ) : (
                <Button size="sm" className="h-8 px-3 text-xs" disabled>
                  {t.login}
                </Button>
              )}
            </div>
          </div>

          {/* Desktop Header */}
          <div className="hidden lg:flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {t.title}
              </h1>
            </div>

            <div className="flex-1 max-w-md mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder={t.search}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-gray-50 border-gray-200 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="outline" size="icon" onClick={toggleDarkMode} className="bg-transparent">
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>

              <Select value={language} onValueChange={(value: "bn" | "en") => setLanguage(value)}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bn">বাং</SelectItem>
                  <SelectItem value="en">EN</SelectItem>
                </SelectContent>
              </Select>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="relative bg-transparent">
                    <ShoppingCart className="h-4 w-4" />
                    {cartItemsCount > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {cartItemsCount}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>{t.cart}</SheetTitle>
                    <SheetDescription>আপনার কার্টে {cartItemsCount}টি পণ্য আছে</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    {cartItems.map((item) => {
                      const product = products.find((p) => p.id === item.id)
                      if (!product) return null

                      return (
                        <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={language === "bn" ? product.name : product.nameEn}
                            width={60}
                            height={60}
                            className="rounded-md"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium">{language === "bn" ? product.name : product.nameEn}</h4>
                            <p className="text-sm text-gray-600">৳{product.price}</p>
                            <div className="flex items-center space-x-2 mt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="px-2">{item.quantity}</span>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <Button size="sm" variant="destructive" onClick={() => removeFromCart(item.id)}>
                            {t.remove}
                          </Button>
                        </div>
                      )
                    })}
                    {cartItems.length === 0 && <p className="text-center text-gray-500 py-8">আপনার কার্ট খালি</p>}
                    {cartItems.length > 0 && (
                      <div className="border-t pt-4">
                        <div className="flex justify-between items-center font-bold text-lg">
                          <span>{t.total}:</span>
                          <span>৳{cartTotal}</span>
                        </div>
                        <Button className="w-full mt-4" size="lg" onClick={handleCheckout}>
                          চেকআউট করুন
                        </Button>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="relative bg-transparent">
                    <Heart className="h-4 w-4" />
                    {wishlist.length > 0 && (
                      <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {wishlist.length}
                      </Badge>
                    )}
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>{t.wishlist}</SheetTitle>
                    <SheetDescription>আপনার পছন্দের তালিকায় {wishlist.length}টি পণ্য আছে</SheetDescription>
                  </SheetHeader>
                  <div className="mt-6 space-y-4">
                    {wishlist.map((productId) => {
                      const product = products.find((p) => p.id === productId)
                      if (!product) return null

                      return (
                        <div key={productId} className="flex items-center space-x-4 p-4 border rounded-lg">
                          <Image
                            src={product.image || "/placeholder.svg"}
                            alt={language === "bn" ? product.name : product.nameEn}
                            width={60}
                            height={60}
                            className="rounded-md"
                          />
                          <div className="flex-1">
                            <h4 className="font-medium">{language === "bn" ? product.name : product.nameEn}</h4>
                            <p className="text-sm text-gray-600">৳{product.price}</p>
                            {product.originalPrice > product.price && (
                              <p className="text-xs text-gray-500 line-through">৳{product.originalPrice}</p>
                            )}
                            <div className="flex items-center mt-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-3 w-3 ${
                                      i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-xs text-gray-600 ml-1">({product.reviews})</span>
                            </div>
                          </div>
                          <div className="flex flex-col space-y-2">
                            <Button
                              size="sm"
                              onClick={() => addToCart(productId)}
                              disabled={!product.inStock}
                              className="text-xs"
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              কার্টে যোগ করুন
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => toggleWishlist(productId)}
                              className="text-xs"
                            >
                              <Heart className="h-3 w-3 mr-1" />
                              সরান
                            </Button>
                          </div>
                        </div>
                      )
                    })}
                    {wishlist.length === 0 && (
                      <div className="text-center py-8">
                        <Heart className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <p className="text-gray-500">আপনার পছন্দের তালিকা খালি</p>
                        <p className="text-sm text-gray-400 mt-2">পণ্যের হার্ট আইকনে ক্লিক করে পছন্দের তালিকায় যোগ করুন</p>
                      </div>
                    )}
                  </div>
                </SheetContent>
              </Sheet>

              {mounted ? (
                isLoggedIn ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="flex items-center space-x-2 bg-transparent">
                        <User className="h-4 w-4" />
                        <span>{user?.name}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => setShowProfile(true)}>
                        <User className="h-4 w-4 mr-2" />
                        {t.profile}
                      </DropdownMenuItem>
                      <DropdownMenuItem>{t.orders}</DropdownMenuItem>
                      <DropdownMenuItem>{t.settings}</DropdownMenuItem>
                      <DropdownMenuItem onClick={handleLogout}>{t.logout}</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button onClick={() => setShowLoginDialog(true)}>
                    <User className="h-4 w-4 mr-2" />
                    {t.login}
                  </Button>
                )
              ) : (
                <Button disabled>
                  <User className="h-4 w-4 mr-2" />
                  {t.login}
                </Button>
              )}
            </div>
          </div>

          {/* Mobile Search Bar with Price Range */}
          <div className="mt-3 lg:hidden space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder={t.search}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          {/* Mobile Sidebar - Sheet */}
          <Sheet open={sidebarCollapsed && window.innerWidth < 1024} onOpenChange={setSidebarCollapsed}>
            <SheetContent side="left" className="w-80 lg:hidden">
              <SheetHeader>
                <SheetTitle className="flex items-center">
                  <Filter className="h-5 w-5 mr-2" />
                  {t.filters}
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {/* Categories */}
                <div>
                  <h3 className="font-medium mb-3 dark:text-white">{t.categories}</h3>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <div key={category.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`mobile-${category.id}`}
                          checked={selectedCategories.includes(category.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedCategories([...selectedCategories, category.id])
                            } else {
                              setSelectedCategories(selectedCategories.filter((c) => c !== category.id))
                            }
                          }}
                        />
                        <Label htmlFor={`mobile-${category.id}`} className="text-sm dark:text-gray-300">
                          {language === "bn" ? category.name : category.nameEn}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="dark:bg-gray-700" />

                {/* Brands */}
                <div>
                  <h3 className="font-medium mb-3 dark:text-white">{t.brands}</h3>
                  <div className="space-y-2">
                    {brands.map((brand) => (
                      <div key={brand} className="flex items-center space-x-2">
                        <Checkbox
                          id={`mobile-${brand}`}
                          checked={selectedBrands.includes(brand)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedBrands([...selectedBrands, brand])
                            } else {
                              setSelectedBrands(selectedBrands.filter((b) => b !== brand))
                            }
                          }}
                        />
                        <Label htmlFor={`mobile-${brand}`} className="text-sm dark:text-gray-300">
                          {brand}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator className="dark:bg-gray-700" />

                {/* In Stock Only */}
                <div className="flex items-center space-x-2">
                  <Checkbox id="mobile-inStock" checked={showInStockOnly} onCheckedChange={(c) => setShowInStockOnly(c === true)} />
                  <Label htmlFor="mobile-inStock" className="text-sm dark:text-gray-300">
                    {t.inStockOnly}
                  </Label>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Desktop Sidebar */}
          <div className={`hidden lg:block transition-all duration-300 ${sidebarCollapsed ? "w-20" : "lg:w-80"}`}>
            <div
              className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 sticky top-24 transition-all duration-300 z-[100] ${
                sidebarCollapsed ? "p-2" : "p-6"
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                {!sidebarCollapsed && (
                  <h2 className="text-lg font-semibold flex items-center dark:text-white">
                    <Filter className="h-5 w-5 mr-2" />
                    {t.filters}
                  </h2>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="flex-shrink-0"
                  title={sidebarCollapsed ? t.showSidebar : t.hideSidebar}
                >
                  {sidebarCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
                </Button>
              </div>

              {sidebarCollapsed ? (
                <div className="flex flex-col space-y-4 items-center">
                  <Button
                    variant={activeIconFilter === "categories" ? "default" : "ghost"}
                    size="icon"
                    title={t.categories}
                    className="w-12 h-12 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => handleIconFilterClick("categories")}
                  >
                    <Filter className="h-5 w-5" />
                  </Button>
                  <Button
                    variant={activeIconFilter === "brands" ? "default" : "ghost"}
                    size="icon"
                    title={t.brands}
                    className="w-12 h-12 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => handleIconFilterClick("brands")}
                  >
                    <Tag className="h-5 w-5" />
                  </Button>
                  <Button
                    variant={activeIconFilter === "price" ? "default" : "ghost"}
                    size="icon"
                    title={t.priceRange}
                    className="w-12 h-12 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => handleIconFilterClick("price")}
                  >
                    <DollarSign className="h-5 w-5" />
                  </Button>
                  <Button
                    variant={activeIconFilter === "stock" ? "default" : "ghost"}
                    size="icon"
                    title={t.inStockOnly}
                    className="w-12 h-12 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => handleIconFilterClick("stock")}
                  >
                    <span className="text-xs font-bold">✓</span>
                  </Button>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Categories */}
                  <div>
                    <h3 className="font-medium mb-3 dark:text-white">{t.categories}</h3>
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={category.id}
                            checked={selectedCategories.includes(category.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedCategories([...selectedCategories, category.id])
                              } else {
                                setSelectedCategories(selectedCategories.filter((c) => c !== category.id))
                              }
                            }}
                          />
                          <Label htmlFor={category.id} className="text-sm dark:text-gray-300">
                            {language === "bn" ? category.name : category.nameEn}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="dark:bg-gray-700" />

                  {/* Brands */}
                  <div>
                    <h3 className="font-medium mb-3 dark:text-white">{t.brands}</h3>
                    <div className="space-y-2">
                      {brands.map((brand) => (
                        <div key={brand} className="flex items-center space-x-2">
                          <Checkbox
                            id={brand}
                            checked={selectedBrands.includes(brand)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedBrands([...selectedBrands, brand])
                              } else {
                                setSelectedBrands(selectedBrands.filter((b) => b !== brand))
                              }
                            }}
                          />
                          <Label htmlFor={brand} className="text-sm dark:text-gray-300">
                            {brand}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator className="dark:bg-gray-700" />

                  {/* Price Range */}
                  <div>
                    <h3 className="font-medium mb-3 dark:text-white">{t.priceRange}</h3>
                    <div className="px-2">
                      <Slider
                        value={priceRange}
                        onValueChange={setPriceRange}
                        max={100000}
                        min={0}
                        step={500}
                        className="mb-4"
                      />
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>৳{priceRange[0]}</span>
                        <span>৳{priceRange[1]}</span>
                      </div>
                    </div>
                  </div>

                  <Separator className="dark:bg-gray-700" />

                  {/* In Stock Only */}
                  <div className="flex items-center space-x-2">
                    <Checkbox id="inStock" checked={showInStockOnly} onCheckedChange={(c) => setShowInStockOnly(c === true)} />
                    <Label htmlFor="inStock" className="text-sm dark:text-gray-300">
                      {t.inStockOnly}
                    </Label>
                  </div>
                </div>
              )}

              {/* Icon Filter Popup */}
              {sidebarCollapsed && activeIconFilter && (
                <div className="absolute left-full top-0 ml-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 p-4 min-w-[250px] z-[9999]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium dark:text-white">
                      {activeIconFilter === "categories" && t.categories}
                      {activeIconFilter === "brands" && t.brands}
                      {activeIconFilter === "price" && t.priceRange}
                      {activeIconFilter === "stock" && t.inStockOnly}
                    </h3>
                    <Button variant="ghost" size="icon" onClick={() => setActiveIconFilter(null)} className="h-6 w-6">
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  {activeIconFilter === "categories" && (
                    <div className="space-y-2">
                      {categories.map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`icon-${category.id}`}
                            checked={selectedCategories.includes(category.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedCategories([...selectedCategories, category.id])
                              } else {
                                setSelectedCategories(selectedCategories.filter((c) => c !== category.id))
                              }
                            }}
                          />
                          <Label htmlFor={`icon-${category.id}`} className="text-sm dark:text-gray-300">
                            {language === "bn" ? category.name : category.nameEn}
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeIconFilter === "brands" && (
                    <div className="space-y-2">
                      {brands.map((brand) => (
                        <div key={brand} className="flex items-center space-x-2">
                          <Checkbox
                            id={`icon-${brand}`}
                            checked={selectedBrands.includes(brand)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedBrands([...selectedBrands, brand])
                              } else {
                                setSelectedBrands(selectedBrands.filter((b) => b !== brand))
                              }
                            }}
                          />
                          <Label htmlFor={`icon-${brand}`} className="text-sm dark:text-gray-300">
                            {brand}
                          </Label>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeIconFilter === "price" && (
                    <div>
                      <div className="px-2">
                        <Slider
                          value={priceRange}
                          onValueChange={setPriceRange}
                          max={100000}
                          min={0}
                          step={500}
                          className="mb-4"
                        />
                        <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                          <span>৳{priceRange[0]}</span>
                          <span>৳{priceRange[1]}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeIconFilter === "stock" && (
                    <div className="flex items-center space-x-2">
                      <Checkbox id="icon-inStock" checked={showInStockOnly} onCheckedChange={(c) => setShowInStockOnly(c === true)} />
                      <Label htmlFor="icon-inStock" className="text-sm dark:text-gray-300">
                        {t.inStockOnly}
                      </Label>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">

            {/* Products Grid - Mobile Optimized */}
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4 lg:gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="group rounded-2xl border border-slate-200/60 dark:border-slate-700/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden bg-white dark:bg-gray-900 flex flex-col"
                >
                  <div className="relative bg-slate-50 dark:bg-slate-800/50 p-2">
                    <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-white dark:bg-slate-800">
                      <Image
                        src={product.image || "/placeholder.svg"}
                        alt={language === "bn" ? product.name : product.nameEn}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-110 transition-transform duration-500 ease-out"
                        onError={(e: any) => { e.currentTarget.src = "/placeholder.svg" }}
                      />
                    </div>
                    
                    {/* Floating Actions */}
                    <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0">
                      <Button
                        size="icon"
                        variant="secondary"
                        className="h-6 w-6 sm:h-9 sm:w-9 rounded-full bg-white/90 dark:bg-slate-800/90 backdrop-blur-md shadow-sm hover:bg-white dark:hover:bg-slate-700 text-slate-600 hover:text-red-500 transition-colors"
                        onClick={() => toggleWishlist(product.id)}
                      >
                        <Heart
                          className={`h-4 w-4 sm:h-4.5 sm:w-4.5 transition-colors ${wishlist.includes(product.id) ? "fill-red-500 text-red-500" : ""}`}
                        />
                      </Button>
                    </div>

                    {/* Status Badges */}
                    <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
                      {!product.inStock && (
                        <Badge variant="destructive" className="px-2 py-0.5 text-[10px] sm:text-xs font-medium uppercase tracking-wider rounded-md shadow-sm">
                          {t.outOfStock}
                        </Badge>
                      )}
                      {product.originalPrice > product.price && (
                        <Badge className="bg-gradient-to-r from-rose-500 to-pink-500 text-white border-0 px-2 py-0.5 text-[10px] sm:text-xs font-semibold rounded-md shadow-sm">
                          {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% ছাড়
                        </Badge>
                      )}
                    </div>
                  </div>

                  <CardContent className="p-2 sm:p-4 flex-1 flex flex-col">
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
                      <Badge variant="secondary" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-0 text-[8px] sm:text-[10px] font-semibold px-1.5 py-0 rounded-full truncate max-w-[60px] sm:max-w-none">
                        {product.brand}
                      </Badge>
                      <div className="flex items-center gap-0.5">
                        <Star className="h-2.5 w-2.5 sm:h-3.5 sm:w-3.5 text-amber-400 fill-amber-400" />
                        <span className="text-[9px] sm:text-xs font-medium text-slate-600 dark:text-slate-400">{Number(product.rating || 0).toFixed(1)}</span>
                      </div>
                    </div>

                    <h3
                      className="font-bold text-xs sm:text-base text-slate-800 dark:text-slate-100 mb-1 line-clamp-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors cursor-pointer"
                      onClick={() => { if (typeof window !== 'undefined') window.location.href = `/products/${product.id}` }}
                    >
                      {language === "bn" ? product.name : product.nameEn}
                    </h3>
                    
                    <p className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-xs mb-2 line-clamp-2 leading-tight sm:leading-relaxed">
                      {language === "bn" ? product.description : product.descriptionEn}
                    </p>

                    <div className="mt-auto pt-1 sm:pt-2 flex flex-col sm:flex-row sm:items-end justify-between gap-1 sm:gap-2">
                      <div className="flex flex-col">
                        {product.originalPrice > product.price && (
                          <span className="text-[9px] sm:text-xs text-slate-400 line-through decoration-slate-300 font-medium leading-none">
                            ৳{product.originalPrice}
                          </span>
                        )}
                        <span className="text-sm sm:text-lg lg:text-xl font-extrabold bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent leading-none sm:leading-normal mt-0.5">
                          ৳{product.price}
                        </span>
                      </div>
                    </div>
                  </CardContent>

                  <div className="px-2 sm:px-4 pb-2 sm:pb-4 pt-0">
                    <Button
                      className={`w-full text-[10px] sm:text-xs font-medium h-7 sm:h-10 rounded-lg sm:rounded-xl transition-all shadow-sm px-1 ${product.inStock ? 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:hover:bg-white dark:text-slate-900 hover:shadow-md' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                      onClick={() => addToCart(product.id)}
                      disabled={!product.inStock}
                      variant="ghost"
                    >
                      <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-2" />
                      {product.inStock ? t.addToCart : t.outOfStock}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Search className="h-12 w-12 sm:h-16 sm:w-16 mx-auto" />
                </div>
                <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">কোন পণ্য পাওয়া যায়নি</h3>
                <p className="text-sm sm:text-base text-gray-600">আপনার ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Profile Dialog - Mobile Optimized */}
      <Dialog open={showProfile} onOpenChange={setShowProfile}>
        <DialogContent className="w-[95vw] max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-gray-800">
          <DialogHeader>
            <DialogTitle className="dark:text-white text-lg sm:text-xl">
              {editingProfile ? t.editProfile : t.profile}
            </DialogTitle>
            <DialogDescription className="dark:text-gray-400 text-sm sm:text-base">
              {editingProfile ? "আপনার প্রোফাইল তথ্য সম্পাদনা করুন" : "আপনার প্রোফাইল তথ্য দেখুন"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 sm:space-y-6">
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16 sm:h-20 sm:w-20">
                <AvatarImage src={userProfile.avatar || "/placeholder.svg"} />
                <AvatarFallback className="text-lg sm:text-2xl">{userProfile.name.charAt(0)}</AvatarFallback>
              </Avatar>
              {editingProfile && (
                <Button variant="outline" size="sm" className="text-xs sm:text-sm bg-transparent">
                  <Camera className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  ছবি পরিবর্তন
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <Label htmlFor="profileName" className="dark:text-white text-sm sm:text-base">
                  {t.name}
                </Label>
                <Input
                  id="profileName"
                  value={userProfile.name}
                  onChange={(e) => setUserProfile((prev) => ({ ...prev, name: e.target.value }))}
                  disabled={!editingProfile}
                  className="dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
              <div>
                <Label htmlFor="profileEmail" className="dark:text-white text-sm sm:text-base">
                  {t.email}
                </Label>
                <Input
                  id="profileEmail"
                  value={userProfile.email}
                  onChange={(e) => setUserProfile((prev) => ({ ...prev, email: e.target.value }))}
                  disabled={!editingProfile}
                  className="dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
              <div>
                <Label htmlFor="profilePhone" className="dark:text-white text-sm sm:text-base">
                  {t.phone}
                </Label>
                <Input
                  id="profilePhone"
                  value={userProfile.phone}
                  onChange={(e) => setUserProfile((prev) => ({ ...prev, phone: e.target.value }))}
                  disabled={!editingProfile}
                  className="dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
              <div>
                <Label htmlFor="profileAddress" className="dark:text-white text-sm sm:text-base">
                  {t.address}
                </Label>
                <Input
                  id="profileAddress"
                  value={userProfile.address}
                  onChange={(e) => setUserProfile((prev) => ({ ...prev, address: e.target.value }))}
                  disabled={!editingProfile}
                  className="dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="profileBio" className="dark:text-white text-sm sm:text-base">
                {t.bio}
              </Label>
              <Textarea
                id="profileBio"
                value={userProfile.bio}
                onChange={(e) => setUserProfile((prev) => ({ ...prev, bio: e.target.value }))}
                disabled={!editingProfile}
                rows={4}
                className="dark:bg-gray-700 dark:text-white text-sm sm:text-base"
                placeholder="আপনার সম্পর্কে কিছু লিখুন..."
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
              {editingProfile ? (
                <>
                  <Button variant="outline" onClick={() => setEditingProfile(false)} className="text-sm sm:text-base">
                    বাতিল
                  </Button>
                  <Button onClick={saveProfile} className="text-sm sm:text-base">
                    <Save className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    {t.saveProfile}
                  </Button>
                </>
              ) : (
                <Button onClick={() => setEditingProfile(true)} className="text-sm sm:text-base">
                  <Edit className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  {t.editProfile}
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={showLoginDialog} onOpenChange={setShowLoginDialog}>
                  <DialogContent className="w-[95vw] max-w-md max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{isSignupMode ? "অ্যাকাউন্ট তৈরি করুন" : t.login}</DialogTitle>
                      <DialogDescription>
                        {isSignupMode ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "আপনার অ্যাকাউন্টে লগইন করুন"}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4">
                      {/* Custom Form */}
                      {isSignupMode ? (
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor="signupName">নাম</Label>
                            <Input
                              id="signupName"
                              type="text"
                              value={signupForm.name}
                              onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                              placeholder="আপনার নাম লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <div>
                            <Label htmlFor="signupEmail">ইমেইল</Label>
                            <Input
                              id="signupEmail"
                              type="email"
                              value={signupForm.email}
                              onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                              placeholder="আপনার ইমেইল লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <div>
                            <Label htmlFor="signupPassword">পাসওয়ার্ড</Label>
                            <Input
                              id="signupPassword"
                              type="password"
                              value={signupForm.password}
                              onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                              placeholder="পাসওয়ার্ড লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <div>
                            <Label htmlFor="confirmPassword">পাসওয়ার্ড নিশ্চিত করুন</Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              value={signupForm.confirmPassword}
                              onChange={(e) => setSignupForm({ ...signupForm, confirmPassword: e.target.value })}
                              placeholder="পাসওয়ার্ড আবার লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <Button onClick={handleSignup} className="w-full" disabled={authLoading}>
                            {authLoading ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "অ্যাকাউন্ট তৈরি করুন"}
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor="email">{t.email}</Label>
                            <Input
                              id="email"
                              type="email"
                              value={loginForm.email}
                              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                              placeholder="আপনার ইমেইল লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <div>
                            <Label htmlFor="password">{t.password}</Label>
                            <Input
                              id="password"
                              type="password"
                              value={loginForm.password}
                              onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                              placeholder="আপনার পাসওয়ার্ড লিখুন"
                              disabled={authLoading}
                            />
                          </div>
                          <Button onClick={handleLogin} className="w-full" disabled={authLoading}>
                            {authLoading ? "লগইন হচ্ছে..." : t.loginButton}
                          </Button>
                        </div>
                      )}

                      <div className="text-center">
                        <Button
                          variant="link"
                          onClick={() => setIsSignupMode(!isSignupMode)}
                          disabled={authLoading}
                          className="text-sm"
                        >
                          {isSignupMode ? "আগে থেকেই অ্যাকাউন্ট আছে? লগইন করুন" : "নতুন অ্যাকাউন্ট তৈরি করুন"}
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
      </div>
  )
}
