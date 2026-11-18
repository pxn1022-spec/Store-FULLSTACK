"use client"

import { useState } from "react"
import type { ProductDetail } from "@/types/product-detail.type"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { TooltipBack } from "@/components/Loading/TooltipBack"
import { Button } from "@/components/ui/button"
import { PlusIcon, MinusIcon } from "lucide-react"
import { ButtonGroup } from "@/components/ui/button-group"
import { useCart } from "@/context/cart-context"

export default function ProductDetailClient({
  product,
}: {
  product: ProductDetail
}) {
  const router = useRouter()
  const { addToCart, ensureSelected } = useCart()
  const productImage = product.product_images[0]?.image_url
  const [quantity, setQuantity] = useState(1)
  const [submittingAction, setSubmittingAction] = useState<
    "add" | "buy" | null
  >(null)

  const isOutOfStock = (product.quantity ?? 0) <= 0
  const maxQuantity = Math.max(1, product.quantity || 1)

  const buildCartInput = () => ({
    id: product.id,
    product_name: product.product_name,
    price: Number(product.price),
    discount_percent: Number(product.discount_percent || 0),
    sale_price:
      product.sale_price != null ? Number(product.sale_price) : null,
    image_url: productImage ?? null,
    quantity: product.quantity,
  })

  const handleAddToCart = async () => {
    if (isOutOfStock || submittingAction) return
    setSubmittingAction("add")
    try {
      await addToCart(buildCartInput(), quantity, { openDrawer: true })
    } finally {
      setSubmittingAction(null)
    }
  }

  const handleBuyNow = async () => {
    if (isOutOfStock || submittingAction) return
    setSubmittingAction("buy")
    try {
      const added = await addToCart(buildCartInput(), quantity, {
        silent: true,
      })
      if (added) {
        ensureSelected(product.id)
        router.push("/cart")
      }
    } finally {
      setSubmittingAction(null)
    }
  }

  return (
    <div className="min-h-screen w-full bg-secondary px-5 py-5">
      <div className="mx-auto max-w-360 space-y-4">
        <Link
          href="/"
          className="inline cursor-pointer font-semibold text-gray-600 transition hover:text-[#FF5252]"
        >
          <TooltipBack />
        </Link>

        <div className="mt-3 grid grid-cols-1 gap-8 rounded-2xl bg-secondary p-6 shadow-sm md:grid-cols-2 md:p-8">
          <div className="group relative flex items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-4">
            {productImage ? (
              <Image
                width={600}
                height={600}
                priority
                src={productImage}
                alt={product.product_name || "Ảnh sản phẩm"}
                className="max-h-100 w-full rounded-lg object-contain transition duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="text-sm text-muted-foreground">
                Chưa có ảnh sản phẩm
              </span>
            )}

            {product.discount_percent > 0 && (
              <span className="absolute top-3 left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white shadow-md">
                -{product.discount_percent}%
              </span>
            )}
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold tracking-wider text-gray-400 uppercase">
                <span>{product.brands?.brand_name}</span>
                <span>•</span>
                <span>{product.categories?.category_name}</span>
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#455A64] md:text-3xl">
                {product.product_name}
              </h1>

              <div className="mt-2 flex gap-4 text-xs text-gray-500">
                <p>
                  Mã SP:{" "}
                  <span className="font-semibold text-gray-700">
                    {product.sku || "N/A"}
                  </span>
                </p>
                <p>
                  Tình trạng:{" "}
                  <span className="font-semibold text-green-600">
                    {product.quantity > 0
                      ? `Còn hàng (${product.quantity})`
                      : "Hết hàng"}
                  </span>
                </p>
              </div>

              <div className="mt-4 flex items-baseline gap-4 rounded-xl border-1 bg-secondary p-4">
                <span className="text-xl font-extrabold text-red-500 sm:text-3xl">
                  {Number(product.sale_price || 0).toLocaleString("vi-VN")} đ
                </span>
                {product.discount_percent > 0 && (
                  <span className="text-base text-gray-400 line-through">
                    {product.price.toLocaleString("vi-VN")} đ
                  </span>
                )}
              </div>

              {product.short_description && (
                <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-lg">
                  {product.short_description}
                </p>
              )}

              <div className="mt-6 flex items-center gap-4">
                <span className="text-xl font-semibold text-gray-600 sm:text-2xl">
                  Số lượng:
                </span>

                <ButtonGroup>
                  <Button
                    type="button"
                    size="lg"
                    disabled={isOutOfStock || quantity <= 1}
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                    aria-label="Giảm số lượng"
                  >
                    <MinusIcon />
                  </Button>
                  <Button type="button" size="lg" className="tabular-nums">
                    {isOutOfStock ? 0 : quantity}
                  </Button>

                  <Button
                    type="button"
                    size="lg"
                    disabled={isOutOfStock || quantity >= maxQuantity}
                    onClick={() =>
                      setQuantity((prev) => Math.min(maxQuantity, prev + 1))
                    }
                    aria-label="Tăng số lượng"
                  >
                    <PlusIcon />
                  </Button>
                </ButtonGroup>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <Button
                type="button"
                variant="destructive"
                disabled={isOutOfStock || submittingAction !== null}
                onClick={() => void handleAddToCart()}
                className="h-15 flex-1 cursor-pointer"
              >
                {isOutOfStock
                  ? "Hết hàng"
                  : submittingAction === "add"
                    ? "Đang thêm..."
                    : "Thêm vào giỏ hàng"}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isOutOfStock || submittingAction !== null}
                onClick={() => void handleBuyNow()}
                className="h-15 flex-1 cursor-pointer"
              >
                {isOutOfStock
                  ? "Hết hàng"
                  : submittingAction === "buy"
                    ? "Đang xử lý..."
                    : "Mua ngay"}
              </Button>
            </div>
          </div>
        </div>

        <div className="my-8 grid grid-cols-1 gap-6 p-6 md:p-8 lg:grid-cols-10">
          <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8 lg:col-span-7">
            <h2 className="mb-4 border-b border-gray-200 pb-2 text-xl font-bold text-[#455A64] uppercase">
              Mô tả sản phẩm
            </h2>

            {product.description ? (
              <div
                className="prose max-w-none space-y-4 text-sm leading-relaxed text-gray-700 md:text-base"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            ) : (
              <p className="text-sm text-gray-500 italic">
                Đang cập nhật mô tả...
              </p>
            )}
          </div>

          {product.product_specifications.length > 0 && (
            <div className="h-fit rounded-2xl bg-white p-6 shadow-sm md:p-8 lg:col-span-3">
              <h2 className="mb-4 border-b border-gray-200 pb-2 text-xl font-bold text-[#455A64]">
                THÔNG SỐ KỸ THUẬT
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <tbody>
                    {product.product_specifications.map((item, index) => (
                      <tr
                        key={item.id || index}
                        className={index % 2 === 0 ? "bg-gray-50" : "bg-white"}
                      >
                        <td className="w-1/2 border-b border-gray-100 px-3 py-3 text-xs font-semibold text-gray-600 uppercase">
                          {item.spec_name}
                        </td>
                        <td className="border-b border-gray-100 px-3 py-3 text-sm text-gray-800">
                          {item.spec_value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
