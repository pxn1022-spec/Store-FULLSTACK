"use client"

import Link from "next/link"
import { ShoppingCart } from "lucide-react"
import { useCart } from "@/context/cart-context"

function Cart() {
  const { cart } = useCart()

  return (
    <Link
      href="/cart"
      aria-label={`Giỏ hàng (${cart.totalItems} sản phẩm)`}
      className="group relative flex cursor-pointer items-center gap-3 px-3 py-2"
    >
      {/* Badge */}
      <span
        data-testid="header-cart-count"
        className="absolute top-0 left-7 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white"
      >
        {cart.totalItems}
      </span>

      {/* Icon */}
      <ShoppingCart
        size={36}
        strokeWidth={1.8}
        className="text-sidebar-foreground transition-colors duration-400 group-hover:text-red-500"
      />

      {/* Text */}
      <span className="hidden text-sm font-medium text-muted-foreground transition-colors md:inline">
        Giỏ hàng
      </span>
    </Link>
  )
}

export default Cart
