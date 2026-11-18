"use client"

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import axios from "axios"
import { toast } from "react-toastify"
import { useAuth } from "@/context/auth-context"
import {
  addCartItemApi,
  clearCartApi,
  getCartApi,
  mergeCartApi,
  removeCartItemApi,
  removeCartItemsApi,
  updateCartItemApi,
} from "@/lib/cart/cart-api"
import {
  buildCartFromGuestItems,
  clearGuestCartStorage,
  EMPTY_CART_RESPONSE,
  readGuestCart,
  toGuestStorageItem,
  writeGuestCart,
} from "@/lib/cart/guest-cart"
import {
  isCartItemPurchasable,
  type AddToCartOptions,
  type AddToCartProductInput,
  type CartContextType,
  type CartItem,
  type CartResponse,
  type CartSelectedSummary,
} from "@/types/cart.type"

const CartContext = createContext<CartContextType | undefined>(undefined)

// Trích xuất thông báo lỗi dễ đọc từ lỗi API (Axios) hoặc trả về chuỗi dự phòng
function extractApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Không thể kết nối tới máy chủ. Vui lòng kiểm tra kết nối mạng."
    }
    const message = error.response.data?.message
    if (Array.isArray(message) && message.length > 0) {
      return message.join(", ")
    }
    if (typeof message === "string" && message.trim().length > 0) {
      return message
    }
  }
  return fallback
}

// Tính toán lại tổng số lượng, tổng tiền và danh sách cảnh báo từ mảng items (dùng cho optimistic update)
function recalculateCartTotals(items: CartItem[]): CartResponse {
  return {
    items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    originalTotal: items.reduce((sum, item) => sum + item.originalTotal, 0),
    discountAmount: items.reduce((sum, item) => sum + item.discountAmount, 0),
    subtotal: items.reduce((sum, item) => sum + item.subtotal, 0),
    warnings: items.flatMap((item) =>
      item.warnings.map((message) => ({
        productId: item.productId,
        message,
      }))
    ),
  }
}

/**
 * Provider quản lý trạng thái giỏ hàng cho cả khách vãng lai (lưu localStorage)
 * và người dùng đã đăng nhập (đồng bộ với backend API).
 */
export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, isLoading: isAuthLoading } = useAuth()
  const [cart, setCart] = useState<CartResponse>(EMPTY_CART_RESPONSE)
  // Danh sách ID sản phẩm đang được chọn để thanh toán
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [isLoading, setIsLoading] = useState<boolean>(true)
  // Danh sách ID sản phẩm đang có request API xử lý (dùng để khóa nút tránh bấm liên tiếp)
  const [pendingItemIds, setPendingItemIds] = useState<number[]>([])
  const [isClearing, setIsClearing] = useState<boolean>(false)
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false)

  // Lưu tập ID đã biết trước đó để tự động tick chọn các sản phẩm mới thêm vào giỏ
  const knownIdsRef = useRef<Set<number>>(new Set())
  // Theo dõi trạng thái user ở lần render trước để phát hiện sự kiện đăng xuất
  const prevUserRef = useRef<typeof user>(null)
  // Ref giữ bản mới nhất của cart để đọc trong các callback bất đồng bộ
  const cartRef = useRef<CartResponse>(cart)

  useEffect(() => {
    cartRef.current = cart
  }, [cart])

  // Cập nhật state giỏ hàng mới và đồng bộ lại danh sách sản phẩm được chọn (selectedIds)
  const applyCartResponse = useCallback((nextCart: CartResponse) => {
    const prevKnown = knownIdsRef.current
    knownIdsRef.current = new Set(nextCart.items.map((item) => item.productId))
    cartRef.current = nextCart

    setCart(nextCart)
    setSelectedIds((prevSelected) => {
      const prevSet = new Set(prevSelected)
      const nextSelected: number[] = []
      for (const item of nextCart.items) {
        const purchasable = isCartItemPurchasable(item)
        if (!purchasable) continue
        // Tự động chọn nếu là sản phẩm mới thêm hoặc trước đó đã được chọn
        if (!prevKnown.has(item.productId) || prevSet.has(item.productId)) {
          nextSelected.push(item.productId)
        }
      }
      return nextSelected
    })
  }, [])

  // Đánh dấu một sản phẩm đang chờ xử lý API
  const addPendingId = useCallback((productId: number) => {
    setPendingItemIds((prev) =>
      prev.includes(productId) ? prev : [...prev, productId]
    )
  }, [])

  // Gỡ trạng thái đang chờ xử lý API của sản phẩm
  const removePendingId = useCallback((productId: number) => {
    setPendingItemIds((prev) => prev.filter((id) => id !== productId))
  }, [])

  // Đồng bộ giỏ hàng mỗi khi trạng thái đăng nhập (user) thay đổi:
  // - Chưa đăng nhập: đọc giỏ hàng tạm từ localStorage
  // - Vừa đăng nhập: gộp (merge) giỏ hàng tạm lên server nếu có, hoặc tải giỏ hàng từ server
  const syncCartWithAuth = useCallback(async () => {
    if (isAuthLoading) return

    const wasAuthenticated = Boolean(prevUserRef.current)
    prevUserRef.current = user

    if (!user) {
      if (wasAuthenticated) {
        // Reset sạch state khi người dùng vừa đăng xuất
        knownIdsRef.current = new Set()
        setCart(EMPTY_CART_RESPONSE)
        setSelectedIds([])
        setIsDrawerOpen(false)
      }
      const guestItems = readGuestCart()
      applyCartResponse(buildCartFromGuestItems(guestItems))
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    try {
      const guestItems = readGuestCart()
      if (guestItems.length > 0) {
        // Gộp giỏ hàng tạm của khách vào tài khoản trên server rồi xóa localStorage
        const merged = await mergeCartApi(
          guestItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          }))
        )
        clearGuestCartStorage()
        applyCartResponse(merged)

        if (merged.warnings.length > 0) {
          toast.warning(
            merged.warnings[0]?.message ||
              "Một số sản phẩm trong giỏ tạm đã được điều chỉnh theo tồn kho."
          )
        }
      } else {
        const serverCart = await getCartApi()
        applyCartResponse(serverCart)
      }
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Không thể tải giỏ hàng của bạn.")
      )
    } finally {
      setIsLoading(false)
    }
  }, [applyCartResponse, isAuthLoading, user])

  // Kích hoạt đồng bộ giỏ hàng khi mount hoặc khi auth thay đổi (kèm cờ hủy để tránh race condition)
  useEffect(() => {
    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        void syncCartWithAuth()
      }
    })
    return () => {
      cancelled = true
    }
  }, [syncCartWithAuth])

  // Tải lại giỏ hàng mới nhất từ localStorage (khách) hoặc server (đã đăng nhập)
  const refreshCart = useCallback(async () => {
    if (isAuthLoading) return
    if (!user) {
      applyCartResponse(buildCartFromGuestItems(readGuestCart()))
      return
    }
    setIsLoading(true)
    try {
      const serverCart = await getCartApi()
      applyCartResponse(serverCart)
    } catch (error) {
      toast.error(
        extractApiErrorMessage(error, "Không thể làm mới giỏ hàng.")
      )
    } finally {
      setIsLoading(false)
    }
  }, [applyCartResponse, isAuthLoading, user])

  // Các hàm điều khiển đóng/mở drawer giỏ hàng
  const openDrawer = useCallback(() => setIsDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), [])
  const setDrawerOpen = useCallback((open: boolean) => setIsDrawerOpen(open), [])

  // Thêm sản phẩm vào giỏ hàng (kiểm tra hợp lệ, tồn kho; lưu localStorage nếu chưa đăng nhập hoặc gọi API nếu đã đăng nhập)
  const addToCart = useCallback(
    async (
      product: AddToCartProductInput,
      quantity = 1,
      options?: AddToCartOptions
    ): Promise<boolean> => {
      if (!Number.isInteger(quantity) || quantity < 1) {
        toast.error("Số lượng sản phẩm phải lớn hơn hoặc bằng 1.")
        return false
      }

      if (product.status && product.status !== "ACTIVE") {
        toast.error("Sản phẩm hiện không được kinh doanh.")
        return false
      }

      if (typeof product.quantity === "number" && product.quantity <= 0) {
        toast.error("Sản phẩm hiện đã hết hàng.")
        return false
      }

      // Xử lý cho khách vãng lai (chưa đăng nhập): lưu vào localStorage
      if (!user) {
        const guestItems = readGuestCart()
        const existingIndex = guestItems.findIndex(
          (item) => item.productId === product.id
        )
        const existing = existingIndex >= 0 ? guestItems[existingIndex] : null
        const maxStock =
          typeof product.quantity === "number"
            ? product.quantity
            : (existing?.stock ?? 99)
        const nextQty = (existing?.quantity ?? 0) + quantity

        if (nextQty > maxStock) {
          toast.error(`Chỉ còn ${maxStock} sản phẩm trong kho.`)
          return false
        }

        const nextItem = toGuestStorageItem(product, nextQty)
        const nextGuestItems =
          existingIndex >= 0
            ? guestItems.map((entry, idx) =>
                idx === existingIndex
                  ? { ...nextItem, stock: maxStock }
                  : entry
              )
            : [...guestItems, nextItem]

        writeGuestCart(nextGuestItems)
        applyCartResponse(buildCartFromGuestItems(nextGuestItems))

        if (!options?.silent) {
          toast.success("Đã thêm sản phẩm vào giỏ hàng.", {
            position: "bottom-left",
          })
        }
        if (options?.openDrawer) {
          setIsDrawerOpen(true)
        }
        return true
      }

      // Xử lý cho người dùng đã đăng nhập: gọi API backend
      addPendingId(product.id)
      try {
        const updatedCart = await addCartItemApi(product.id, quantity)
        applyCartResponse(updatedCart)

        if (!options?.silent) {
          toast.success("Đã thêm sản phẩm vào giỏ hàng.", {
            position: "bottom-left",
          })
        }
        if (options?.openDrawer) {
          setIsDrawerOpen(true)
        }
        return true
      } catch (error) {
        toast.error(
          extractApiErrorMessage(
            error,
            "Không thể thêm sản phẩm vào giỏ hàng."
          )
        )
        return false
      } finally {
        removePendingId(product.id)
      }
    },
    [addPendingId, applyCartResponse, removePendingId, user]
  )

  // Cập nhật số lượng của một sản phẩm trong giỏ (có áp dụng Optimistic UI Update và rollback khi lỗi)
  const updateQuantity = useCallback(
    async (productId: number, quantity: number) => {
      if (!Number.isInteger(quantity) || quantity < 1) return
      if (pendingItemIds.includes(productId)) return

      // Khách vãng lai: cập nhật trực tiếp trong localStorage
      if (!user) {
        const guestItems = readGuestCart()
        const target = guestItems.find((item) => item.productId === productId)
        if (!target) return

        if (quantity > target.stock) {
          toast.error(`Chỉ còn ${target.stock} sản phẩm trong kho.`)
          return
        }

        const nextGuestItems = guestItems.map((item) =>
          item.productId === productId ? { ...item, quantity } : item
        )
        writeGuestCart(nextGuestItems)
        applyCartResponse(buildCartFromGuestItems(nextGuestItems))
        return
      }

      const previousCart = cartRef.current
      const currentItem = previousCart.items.find(
        (item) => item.productId === productId
      )
      if (!currentItem) return

      if (quantity > currentItem.stock) {
        toast.error(`Chỉ còn ${currentItem.stock} sản phẩm trong kho.`)
        return
      }

      addPendingId(productId)
      // Cập nhật giao diện trước (Optimistic update) để UI phản hồi tức thì
      const optimisticItems = previousCart.items.map((item) => {
        if (item.productId !== productId) return item
        const originalTotal = item.price * quantity
        const subtotal = item.unitPrice * quantity
        return {
          ...item,
          quantity,
          originalTotal,
          discountAmount: Math.max(0, originalTotal - subtotal),
          subtotal,
        }
      })
      setCart(recalculateCartTotals(optimisticItems))

      try {
        const updatedCart = await updateCartItemApi(productId, quantity)
        applyCartResponse(updatedCart)
      } catch (error) {
        // Khôi phục lại state cũ nếu API thất bại
        setCart(previousCart)
        toast.error(
          extractApiErrorMessage(error, "Không thể cập nhật số lượng sản phẩm.")
        )
      } finally {
        removePendingId(productId)
      }
    },
    [addPendingId, applyCartResponse, pendingItemIds, removePendingId, user]
  )

  // Xóa một sản phẩm khỏi giỏ hàng (có Optimistic update và rollback nếu gọi API thất bại)
  const removeItem = useCallback(
    async (productId: number) => {
      if (pendingItemIds.includes(productId)) return

      if (!user) {
        const nextGuestItems = readGuestCart().filter(
          (item) => item.productId !== productId
        )
        writeGuestCart(nextGuestItems)
        applyCartResponse(buildCartFromGuestItems(nextGuestItems))
        toast.info("Đã xóa sản phẩm khỏi giỏ hàng.")
        return
      }

      const previousCart = cartRef.current
      const previousSelected = selectedIds
      addPendingId(productId)

      // Xóa tạm trên giao diện trước khi chờ server phản hồi
      setCart(
        recalculateCartTotals(
          previousCart.items.filter((item) => item.productId !== productId)
        )
      )
      setSelectedIds((prev) => prev.filter((id) => id !== productId))

      try {
        const updatedCart = await removeCartItemApi(productId)
        applyCartResponse(updatedCart)
        toast.info("Đã xóa sản phẩm khỏi giỏ hàng.")
      } catch (error) {
        // Khôi phục lại giỏ hàng và các mục đang chọn nếu xóa thất bại
        setCart(previousCart)
        setSelectedIds(previousSelected)
        toast.error(
          extractApiErrorMessage(error, "Không thể xóa sản phẩm khỏi giỏ hàng.")
        )
      } finally {
        removePendingId(productId)
      }
    },
    [
      addPendingId,
      applyCartResponse,
      pendingItemIds,
      removePendingId,
      selectedIds,
      user,
    ]
  )

  // Xóa toàn bộ sản phẩm trong giỏ hàng
  const clearCart = useCallback(async () => {
    if (isClearing) return

    if (!user) {
      clearGuestCartStorage()
      applyCartResponse(EMPTY_CART_RESPONSE)
      toast.info("Đã xóa toàn bộ giỏ hàng.")
      return
    }

    const previousCart = cartRef.current
    const previousSelected = selectedIds
    setIsClearing(true)
    setCart(EMPTY_CART_RESPONSE)
    setSelectedIds([])

    try {
      const updatedCart = await clearCartApi()
      applyCartResponse(updatedCart)
      toast.info("Đã xóa toàn bộ giỏ hàng.")
    } catch (error) {
      setCart(previousCart)
      setSelectedIds(previousSelected)
      toast.error(
        extractApiErrorMessage(error, "Không thể xóa toàn bộ giỏ hàng.")
      )
    } finally {
      setIsClearing(false)
    }
  }, [applyCartResponse, isClearing, selectedIds, user])

  // Xóa hàng loạt các sản phẩm đang được tick chọn
  const removeSelectedItems = useCallback(async () => {
    if (selectedIds.length === 0) return

    // Nếu đã chọn tất cả sản phẩm thì gọi luôn clearCart() cho tối ưu
    if (selectedIds.length === cartRef.current.items.length) {
      await clearCart()
      return
    }

    if (!user) {
      const toRemove = new Set(selectedIds)
      const nextGuestItems = readGuestCart().filter(
        (item) => !toRemove.has(item.productId)
      )
      writeGuestCart(nextGuestItems)
      applyCartResponse(buildCartFromGuestItems(nextGuestItems))
      toast.info("Đã xóa các sản phẩm đã chọn.")
      return
    }

    const idsToDelete = [...selectedIds]
    const toRemove = new Set(idsToDelete)
    const previousCart = cartRef.current
    const previousSelected = selectedIds
    idsToDelete.forEach(addPendingId)

    // Cập nhật giao diện trước (Optimistic update) và xóa nhiều sản phẩm trong 1 request
    setCart(
      recalculateCartTotals(
        previousCart.items.filter((item) => !toRemove.has(item.productId))
      )
    )
    setSelectedIds([])

    try {
      const latestCart = await removeCartItemsApi(idsToDelete)
      applyCartResponse(latestCart)
      toast.info("Đã xóa các sản phẩm đã chọn.")
    } catch (error) {
      setCart(previousCart)
      setSelectedIds(previousSelected)
      toast.error(
        extractApiErrorMessage(
          error,
          "Không thể xóa các sản phẩm đã chọn."
        )
      )
    } finally {
      idsToDelete.forEach(removePendingId)
    }
  }, [
    addPendingId,
    applyCartResponse,
    clearCart,
    removePendingId,
    selectedIds,
    user,
  ])

  // Bật/tắt chọn một sản phẩm (chỉ cho phép chọn sản phẩm đủ điều kiện mua)
  const toggleSelect = useCallback((productId: number) => {
    const target = cartRef.current.items.find(
      (item) => item.productId === productId
    )
    if (!target || !isCartItemPurchasable(target)) return

    setSelectedIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }, [])

  // Chọn tất cả hoặc bỏ chọn tất cả các sản phẩm có thể mua trong giỏ
  const toggleSelectAll = useCallback(() => {
    const purchasableIds = cartRef.current.items
      .filter(isCartItemPurchasable)
      .map((item) => item.productId)

    setSelectedIds((prev) =>
      prev.length === purchasableIds.length && purchasableIds.length > 0
        ? []
        : purchasableIds
    )
  }, [])

  // Đảm bảo một sản phẩm cụ thể luôn nằm trong danh sách được chọn (ví dụ khi bấm "Mua ngay")
  const ensureSelected = useCallback((productId: number) => {
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev : [...prev, productId]
    )
  }, [])

  // Tính toán tổng tiền, giảm giá và số lượng dựa trên các sản phẩm đang được tick chọn
  const selectedSummary = useMemo<CartSelectedSummary>(() => {
    const selectedSet = new Set(selectedIds)
    const selectedItems = cart.items.filter(
      (item) => selectedSet.has(item.productId) && isCartItemPurchasable(item)
    )
    return {
      count: selectedItems.length,
      totalQuantity: selectedItems.reduce((sum, item) => sum + item.quantity, 0),
      originalTotal: selectedItems.reduce(
        (sum, item) => sum + item.originalTotal,
        0
      ),
      discountAmount: selectedItems.reduce(
        (sum, item) => sum + item.discountAmount,
        0
      ),
      subtotal: selectedItems.reduce((sum, item) => sum + item.subtotal, 0),
    }
  }, [cart.items, selectedIds])

  const contextValue = useMemo<CartContextType>(
    () => ({
      items: cart.items,
      selectedIds,
      totalQuantity: cart.totalQuantity,
      originalTotal: cart.originalTotal,
      discountAmount: cart.discountAmount,
      subtotal: cart.subtotal,
      selectedSummary,
      warnings: cart.warnings,
      isLoading,
      pendingItemIds,
      isClearing,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      setDrawerOpen,
      addToCart,
      updateQuantity,
      removeItem,
      removeSelectedItems,
      clearCart,
      toggleSelect,
      toggleSelectAll,
      ensureSelected,
      refreshCart,
    }),
    [
      cart,
      selectedIds,
      selectedSummary,
      isLoading,
      pendingItemIds,
      isClearing,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      setDrawerOpen,
      addToCart,
      updateQuantity,
      removeItem,
      removeSelectedItems,
      clearCart,
      toggleSelect,
      toggleSelectAll,
      ensureSelected,
      refreshCart,
    ]
  )

  return (
    <CartContext.Provider value={contextValue}>{children}</CartContext.Provider>
  )
}

// Hook tiện ích để truy cập CartContext từ các component con
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("Bạn phải sử dụng useCart() bên trong CartProvider.")
  }
  return context
}
