"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Package } from "lucide-react"
import { cn } from "@/lib/utils"
import type { CartProductThumbnailProps } from "@/types/cart.type"

export function CartProductThumbnail({
  productId,
  productName,
  thumbnail,
  className,
  sizes = "80px",
  onNavigate,
}: CartProductThumbnailProps) {
  const [hasError, setHasError] = useState(false)
  const showFallback = !thumbnail || hasError

  return (
    <Link
      href={`/product-detail/${productId}`}
      onClick={onNavigate}
      aria-label={`Xem chi tiết ${productName}`}
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white transition-opacity hover:opacity-90",
        className
      )}
    >
      {showFallback ? (
        <div className="flex size-full items-center justify-center bg-muted text-muted-foreground">
          <Package className="size-6" />
        </div>
      ) : (
        <Image
          src={thumbnail}
          alt={productName}
          fill
          sizes={sizes}
          className="object-contain p-1"
          onError={() => setHasError(true)}
        />
      )}
    </Link>
  )
}
