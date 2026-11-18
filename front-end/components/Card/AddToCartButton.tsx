"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import axios from "axios"
import { toast } from "react-toastify"
import { ConfettiButton } from "../velora/confetti"
import { useAuth } from "@/context/auth-context"
import { useCart } from "@/context/cart-context"

export function AddToCartButton({ productId }: { productId: number }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const [submitting, setSubmitting] = useState(false)

  const handleAdd = async () => {
    if (!user) {
      toast.info("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.")
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname || "/")}`)
      return
    }
    if (submitting) return
    setSubmitting(true)
    try {
      await addToCart(productId, 1)
      toast.success("Đã thêm sản phẩm vào giỏ hàng!")
    } catch (error) {
      let msg = "Không thể thêm vào giỏ hàng."
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        msg = Array.isArray(error.response.data.message)
          ? error.response.data.message.join(", ")
          : error.response.data.message
      }
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ConfettiButton
      type="button"
      disabled={submitting}
      onClick={handleAdd}
      className="bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40"
    >
      {submitting ? "Đang thêm..." : "Thêm vào giỏ hàng 🎉"}
    </ConfettiButton>
  )
}
