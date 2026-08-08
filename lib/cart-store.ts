import { create } from 'zustand'
import { cartApi, CartItem, Product } from './api'
import { toast } from 'sonner'

interface CartState {
  items: CartItem[]
  isLoading: boolean
  isInitialized: boolean
  fetchCart: () => Promise<void>
  addToCart: (product: Product, quantity?: number) => Promise<void>
  updateQuantity: (id: number, quantity: number) => Promise<void>
  removeFromCart: (id: number) => Promise<void>
  clearCart: () => Promise<void>
  resetCartLocal: () => void
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  isInitialized: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true })
      const data = await cartApi.get()
      set({ items: data, isInitialized: true })
    } catch (error: any) {
      if (error.message !== "Unauthenticated.") {
        console.error('Failed to fetch cart:', error)
      }
      // If unauthorized, just keep cart empty
      set({ items: [], isInitialized: true })
    } finally {
      set({ isLoading: false })
    }
  },

  addToCart: async (product: Product, quantity = 1) => {
    try {
      set({ isLoading: true })
      await cartApi.add(product.id, quantity)
      await get().fetchCart()
      toast.success(`${product.name} added to cart`)
    } catch (error: any) {
      toast.error(error.message || 'Failed to add to cart. Please login first.')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  updateQuantity: async (id: number, quantity: number) => {
    try {
      set({ isLoading: true })
      await cartApi.update(id, quantity)
      await get().fetchCart()
    } catch (error: any) {
      toast.error('Failed to update quantity')
    } finally {
      set({ isLoading: false })
    }
  },

  removeFromCart: async (id: number) => {
    try {
      set({ isLoading: true })
      await cartApi.remove(id)
      await get().fetchCart()
      toast.success('Item removed from cart')
    } catch (error) {
      toast.error('Failed to remove item')
    } finally {
      set({ isLoading: false })
    }
  },

  clearCart: async () => {
    try {
      set({ isLoading: true })
      await cartApi.clear()
      set({ items: [] })
    } catch (error) {
      console.error('Failed to clear cart:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  resetCartLocal: () => {
    set({ items: [] })
  }
}))
