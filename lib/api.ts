// API Service Layer — connects Next.js to Laravel backend
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"
export const STORAGE_URL = process.env.NEXT_PUBLIC_STORAGE_URL || "http://localhost:8000/storage"

let token: string | null = null

if (typeof window !== "undefined") {
  token = localStorage.getItem("adelex_token")
}

export function setToken(newToken: string | null) {
  token = newToken
  if (typeof window !== "undefined") {
    if (newToken) {
      localStorage.setItem("adelex_token", newToken)
    } else {
      localStorage.removeItem("adelex_token")
    }
  }
}

export function getToken() {
  if (typeof window !== "undefined") {
    return localStorage.getItem("adelex_token")
  }
  return token
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const currentToken = getToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers as Record<string, string>),
  }

  if (currentToken) {
    headers["Authorization"] = `Bearer ${currentToken}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Network error" }))
    throw new Error(error.message || `HTTP ${response.status}`)
  }

  return response.json()
}

// ── AUTH ──────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  register: (name: string, email: string, password: string, password_confirmation: string) =>
    request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, password_confirmation }),
    }),

  logout: () => request("/auth/logout", { method: "POST" }),

  profile: () => request<User>("/auth/profile"),

  updateProfile: (data: Partial<User>) =>
    request<User>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

// ── PRODUCTS ──────────────────────────────────────────────────────────
export const productsApi = {
  list: (params?: {
    search?: string
    category?: string
    brand?: string
    min_price?: number
    max_price?: number
    in_stock?: boolean
    sort?: string
    page?: number
  }) => {
    const query = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== "") {
          query.set(key, String(val))
        }
      })
    }
    return request<PaginatedResponse<Product>>(`/products?${query}`)
  },

  get: (id: number) => request<Product>(`/products/${id}`),

  // Admin
  create: (data: FormData) =>
    fetch(`${API_URL}/admin/products`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        Accept: "application/json",
      },
      body: data,
    }).then(async (r) => {
      if (!r.ok) {
        const err = await r.json().catch(() => ({ message: "Error" }))
        throw new Error(err.message || "Failed to create product")
      }
      return r.json()
    }),

  update: (id: number, data: FormData) =>
    fetch(`${API_URL}/admin/products/${id}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        Accept: "application/json",
      },
      body: data,
    }).then(async (r) => {
      if (!r.ok) {
        const err = await r.json().catch(() => ({ message: "Error" }))
        throw new Error(err.message || "Failed to update product")
      }
      return r.json()
    }),

  delete: (id: number) =>
    request(`/admin/products/${id}`, { method: "DELETE" }),
}

// ── CATEGORIES ────────────────────────────────────────────────────────
export const categoriesApi = {
  list: () => request<Category[]>("/categories"),
  create: (data: Partial<Category>) =>
    request<Category>("/admin/categories", { method: "POST", body: JSON.stringify(data) }),
  update: (id: number, data: Partial<Category>) =>
    request<Category>(`/admin/categories/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: number) =>
    request(`/admin/categories/${id}`, { method: "DELETE" }),
}

// ── BRANDS ────────────────────────────────────────────────────────────
export const brandsApi = {
  list: () => request<Brand[]>("/brands"),

  // Admin
  create: (data: FormData) =>
    fetch(`${API_URL}/admin/brands`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        Accept: "application/json",
      },
      body: data,
    }).then(async (r) => {
      if (!r.ok) {
        const err = await r.json().catch(() => ({ message: "Error" }))
        throw new Error(err.message || "Failed to create brand")
      }
      return r.json()
    }),

  update: (id: number, data: FormData) =>
    fetch(`${API_URL}/admin/brands/${id}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`,
        Accept: "application/json",
      },
      body: data,
    }).then(async (r) => {
      if (!r.ok) {
        const err = await r.json().catch(() => ({ message: "Error" }))
        throw new Error(err.message || "Failed to update brand")
      }
      return r.json()
    }),

  delete: (id: number) =>
    request(`/admin/brands/${id}`, { method: "DELETE" }),
}

// ── CART ──────────────────────────────────────────────────────────────
export const cartApi = {
  get: () => request<CartItem[]>("/cart"),
  add: (product_id: number, quantity = 1) =>
    request<CartItem>("/cart", { method: "POST", body: JSON.stringify({ product_id, quantity }) }),
  update: (id: number, quantity: number) =>
    request<CartItem>(`/cart/${id}`, { method: "PUT", body: JSON.stringify({ quantity }) }),
  remove: (id: number) => request(`/cart/${id}`, { method: "DELETE" }),
  clear: () => request("/cart/clear", { method: "DELETE" }),
}

// ── WISHLIST ──────────────────────────────────────────────────────────
export const wishlistApi = {
  get: () => request<Product[]>("/wishlist"),
  toggle: (product_id: number) =>
    request<{ added: boolean }>(`/wishlist/${product_id}`, { method: "POST" }),
}

// ── ORDERS ────────────────────────────────────────────────────────────
export const ordersApi = {
  list: () => request<Order[]>("/orders"),
  get: (id: number) => request<Order>(`/orders/${id}`),
  place: (data: PlaceOrderData) =>
    request<Order>("/orders", { method: "POST", body: JSON.stringify(data) }),

  // Admin
  adminList: (params?: { status?: string; page?: number }) => {
    const query = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val) query.set(key, String(val))
      })
    }
    return request<PaginatedResponse<Order>>(`/admin/orders?${query}`)
  },
  updateStatus: (id: number, status: string) =>
    request<Order>(`/admin/orders/${id}/status`, { method: "PUT", body: JSON.stringify({ status }) }),
}

// ── ADMIN ─────────────────────────────────────────────────────────────
export const adminApi = {
  dashboard: () => request<DashboardStats>("/admin/dashboard"),
  users: (params?: { page?: number; search?: string }) => {
    const query = new URLSearchParams()
    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val) query.set(key, String(val))
      })
    }
    return request<PaginatedResponse<User>>(`/admin/users?${query}`)
  },
  banners: () => request<Banner[]>("/admin/banners"),
  createBanner: (data: FormData) =>
    fetch(`${API_URL}/admin/banners`, {
      method: "POST",
      headers: { Authorization: `Bearer ${getToken()}`, Accept: "application/json" },
      body: data,
    }).then((r) => r.json()),
  deleteBanner: (id: number) => request(`/admin/banners/${id}`, { method: "DELETE" }),
  settings: () => request<SiteSettings>("/admin/settings"),
  updateSettings: (data: Partial<SiteSettings>) =>
    request<SiteSettings>("/admin/settings", { method: "PUT", body: JSON.stringify(data) }),
  loginAsAdmin: (email: string, password: string) =>
    request<{ token: string; admin: AdminUser }>("/admin/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
}

// ── TYPES ─────────────────────────────────────────────────────────────
export interface User {
  id: number
  name: string
  email: string
  phone?: string
  address?: string
  bio?: string
  avatar?: string
  created_at?: string
}

export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
}

export interface Product {
  id: number
  name: string
  name_en: string
  description: string
  description_en: string
  price: number
  original_price: number
  category_id: number
  brand_id: number
  category?: Category
  brand?: Brand
  images?: string[]
  image?: string
  rating?: number
  reviews_count?: number
  in_stock: boolean
  stock_quantity: number
  created_at?: string
}

export interface Category {
  id: number
  name: string
  name_en: string
  slug: string
  image?: string
  products_count?: number
}

export interface Brand {
  id: number
  name: string
  logo?: string
  products_count?: number
}

export interface CartItem {
  id: number
  product_id: number
  quantity: number
  product: Product
}

export interface OrderItem {
  id: number
  product_id: number
  quantity: number
  price: number
  product: Product
}

export interface Order {
  id: number
  user_id: number
  user?: User
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  total: number
  shipping_address: string
  phone: string
  payment_method: string
  payment_status: "pending" | "paid" | "failed"
  items: OrderItem[]
  created_at: string
}

export interface PlaceOrderData {
  shipping_address: string
  phone: string
  payment_method: "cod" | "bkash" | "sslcommerz"
  coupon_code?: string
}

export interface DashboardStats {
  total_orders: number
  total_revenue: number
  total_users: number
  total_products: number
  orders_today: number
  revenue_today: number
  recent_orders: Order[]
  top_products: Product[]
  monthly_revenue: { month: string; revenue: number }[]
  order_status_counts: { status: string; count: number }[]
}

export interface Banner {
  id: number
  title: string
  subtitle?: string
  image: string
  link?: string
  is_active: boolean
  order: number
}

export interface SiteSettings {
  site_name: string
  site_name_bn: string
  site_email: string
  site_phone: string
  site_address: string
  currency_symbol: string
  delivery_charge: number
  free_delivery_above: number
  maintenance_mode: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}
