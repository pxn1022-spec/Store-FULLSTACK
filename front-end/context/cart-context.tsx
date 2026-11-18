"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { useAuth } from "@/context/auth-context"
import {
  addCartItemApi,
  getCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "@/lib/api/cart"
import type { CartResponse } from "@/types/order.type"

interface CartContextType {
  cart: CartResponse
  isLoading: boolean
  refreshCart: () => Promise<void>
  addToCart: (productId: number, quantity: number) => Promise<CartResponse>
  updateQuantity: (productId: number, quantity: number) => Promise<CartResponse>
  removeItem: (productId: number) => Promise<CartResponse>
}

const EMPTY_CART: CartResponse = {
  items: [],
  totalItems: 0,
  totalAmount: "0.00",
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: authLoading } = useAuth()
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART)
  const [isLoading, setIsLoading] = useState(false)

  const refreshCart = useCallback(async () => {
    if (!user) {
      setCart(EMPTY_CART)
      return
    }
    setIsLoading(true)
    try {
      const data = await getCartApi()
      setCart(data)
    } catch {
      // Keep previous cart state if network/transient error occurs
    } finally {
      setIsLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setCart(EMPTY_CART)
      return
    }
    void refreshCart()
  }, [user, authLoading, refreshCart])

  const addToCart = useCallback(async (productId: number, quantity: number) => {
    const data = await addCartItemApi(productId, quantity)
    setCart(data)
    return data
  }, [])

  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      const data = await updateCartItemApi(productId, quantity)
      setCart(data)
      return data
    },
    []
  )

  const removeItem = useCallback(async (productId: number) => {
    const data = await removeCartItemApi(productId)
    setCart(data)
    return data
  }, [])

  const value = useMemo(
    () => ({
      cart,
      isLoading,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
    }),
    [cart, isLoading, refreshCart, addToCart, updateQuantity, removeItem]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart phải được sử dụng bên trong CartProvider")
  }
  return ctx
}
