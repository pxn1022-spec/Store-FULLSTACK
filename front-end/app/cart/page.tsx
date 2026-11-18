import type { Metadata } from "next"
import { Suspense } from "react"
import { CartPageClient } from "@/components/cart/CartPageClient"
import { CartSkeleton } from "@/components/cart/CartSkeleton"

export const metadata: Metadata = {
  title: "Giỏ hàng | PC Store",
  description:
    "Quản lý sản phẩm trong giỏ hàng, kiểm tra tồn kho và tiến hành đặt hàng tại PC Store.",
}

export default function CartPage() {
  return (
    <Suspense fallback={<CartSkeleton />}>
      <CartPageClient />
    </Suspense>
  )
}
