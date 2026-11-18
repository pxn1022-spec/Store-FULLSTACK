"use client"

import { useEffect, useRef, useState } from "react"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/context/cart-context"
import { cn } from "@/lib/utils"

function Cart() {
  const { totalQuantity, openDrawer } = useCart()
  const [isPulsing, setIsPulsing] = useState(false)
  const prevQuantityRef = useRef<number | null>(null)

  useEffect(() => {
    if (
      prevQuantityRef.current !== null &&
      prevQuantityRef.current !== totalQuantity
    ) {
      setIsPulsing(true)
      const timer = window.setTimeout(() => setIsPulsing(false), 300)
      prevQuantityRef.current = totalQuantity
      return () => window.clearTimeout(timer)
    }
    prevQuantityRef.current = totalQuantity
  }, [totalQuantity])

  const badgeLabel = totalQuantity > 99 ? "99+" : String(totalQuantity)

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Mở giỏ hàng (${totalQuantity} sản phẩm)`}
      className="group relative flex cursor-pointer items-center gap-3 px-3 py-2"
    >
      {/* Badge */}
      <span
        className={cn(
          "absolute top-0 left-7 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-bold tabular-nums transition-transform duration-300",
          totalQuantity > 0
            ? "bg-red-500 text-white shadow-sm"
            : "bg-muted text-muted-foreground",
          isPulsing && "scale-125"
        )}
      >
        {badgeLabel}
      </span>

      {/* Icon */}
      <ShoppingCart
        size={36}
        strokeWidth={1.8}
        className="text-sidebar-foreground transition-colors duration-300 group-hover:text-red-500"
      />

      {/* Text */}
      <span className="hidden text-sm font-medium text-muted-foreground transition-colors group-hover:text-foreground md:inline">
        Giỏ hàng
      </span>
    </button>
  )
}

export default Cart
