"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { toast } from "react-toastify"
import { useCart } from "@/context/cart-context"
import { ConfettiButton } from "../velora/confetti"

export interface ProductsDrop {
  id: number
  product_name: string
  price: number
  discount_percent: number
  image_url: string
  sale_price: number
  quantity?: number
}

export default function ProductsCard({
  product_name,
  id,
  image_url,
  price,
  sale_price,
  discount_percent,
  quantity,
}: ProductsDrop) {
  const { addToCart, openDrawer } = useCart()
  const [isAdding, setIsAdding] = useState(false)

  const handleAddToCart = async () => {
    if (isAdding) return
    setIsAdding(true)
    try {
      const added = await addToCart(
        {
          id,
          product_name,
          price: Number(price),
          discount_percent: Number(discount_percent || 0),
          sale_price: sale_price != null ? Number(sale_price) : null,
          image_url,
          quantity,
        },
        1,
        { silent: true }
      )

      if (added) {
        toast.success(
          <div className="flex items-center justify-between gap-3">
            <span>Đã thêm vào giỏ hàng</span>
            <button
              type="button"
              onClick={() => openDrawer()}
              className="shrink-0 cursor-pointer font-semibold underline underline-offset-2"
            >
              Xem giỏ
            </button>
          </div>,
          { position: "bottom-left" }
        )
      }
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <div className="flex h-120 flex-col justify-between rounded-lg border border-ring bg-background p-3 shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Khung chứa ảnh & badge giảm giá */}
      <div className="relative mb-4 aspect-square h-60 w-full cursor-pointer overflow-hidden rounded-lg bg-white">
        {/* Badge giảm giá (chỉ hiện khi có discount) */}
        {discount_percent > 0 && (
          <div className="absolute top-1 left-1 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-red-500 p-5 text-[11px] font-bold text-white shadow-sm">
            -{discount_percent}%
          </div>
        )}

        {/* Ảnh sản phẩm */}
        <Link
          href={`/product-detail/${id}`}
          className="relative block h-full w-full"
        >
          <Image
            src={image_url}
            alt={product_name}
            fill
            className="object-contain transition-transform duration-300 hover:scale-110"
            sizes="240px"
          />
        </Link>
      </div>

      {/* Nội dung thông tin sản phẩm */}
      <div className="flex min-h-20 flex-col justify-between gap-2 px-1 text-center">
        {/* Tên sản phẩm */}
        <Link href={`/product-detail/${id}`}>
          <h3 className="line-clamp-2 min-h-12 cursor-pointer text-base leading-snug font-bold text-muted-foreground transition-colors hover:text-primary">
            {product_name}
          </h3>
        </Link>

        {/* Giá sản phẩm */}
        <div className="min-h-[28px] items-center justify-center gap-2">
          {/* Giá gốc - luôn chiếm chỗ, nhưng ẩn nếu không có discount */}
          <span
            className={`text-sm line-through decoration-1 sm:text-lg ${
              discount_percent > 0 ? "text-gray-400" : "invisible"
            }`}
          >
            {Number(price).toLocaleString("vi-VN")}đ
          </span>

          {/* Giá bán */}
          <div className="text-lg font-bold text-primary text-red-500 sm:text-2xl">
            {Number(sale_price).toLocaleString("vi-VN")}đ
          </div>
        </div>
        <ConfettiButton
          type="button"
          disabled={isAdding}
          onClick={() => void handleAddToCart()}
          className="bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 disabled:pointer-events-none disabled:opacity-60 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40"
        >
          {isAdding ? "Đang thêm..." : "Thêm vào giỏ hàng 🎉"}
        </ConfettiButton>
      </div>
    </div>
  )
}
