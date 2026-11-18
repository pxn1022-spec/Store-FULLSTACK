"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import {
  ArrowRight,
  MinusIcon,
  PlusIcon,
  ShoppingBag,
  Trash2,
} from "lucide-react"
import { toast } from "react-toastify"
import { useAuth } from "@/context/auth-context"
import { useCart } from "@/context/cart-context"
import { OrderStepper } from "@/components/checkout/OrderStepper"
import { TextReveal } from "@/components/velora/text-reveal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import Spinner from "@/components/ui/Spinner"

function formatVnd(value: string | number) {
  return `${Number(value || 0).toLocaleString("vi-VN")} đ`
}

export default function CartPage() {
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()
  const { cart, isLoading: cartLoading, updateQuantity, removeItem } = useCart()
  const [busyProductId, setBusyProductId] = useState<number | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?callbackUrl=%2Fcart")
    }
  }, [authLoading, user, router])

  const handleUpdateQty = async (productId: number, nextQty: number) => {
    if (nextQty < 1 || busyProductId !== null) return
    setBusyProductId(productId)
    try {
      await updateQuantity(productId, nextQty)
    } catch (error) {
      let msg = "Không thể cập nhật số lượng."
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        msg = Array.isArray(error.response.data.message)
          ? error.response.data.message.join(", ")
          : error.response.data.message
      }
      toast.error(msg)
    } finally {
      setBusyProductId(null)
    }
  }

  const handleRemove = async (productId: number) => {
    if (busyProductId !== null) return
    setBusyProductId(productId)
    try {
      await removeItem(productId)
      toast.info("Đã xóa sản phẩm khỏi giỏ hàng.")
    } catch {
      toast.error("Không thể xóa sản phẩm khỏi giỏ hàng.")
    } finally {
      setBusyProductId(null)
    }
  }

  if (authLoading || (!user && !authLoading)) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12">
        <Spinner />
      </section>
    )
  }

  const hasUnavailableItem = cart.items.some(
    (item) => item.status !== "ACTIVE" || item.stock < item.quantity
  )

  return (
    <section className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">
      <OrderStepper currentStep={1} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
          <TextReveal text="Giỏ hàng của bạn" />
        </h1>
        <span className="text-sm text-muted-foreground">
          {cart.totalItems} sản phẩm
        </span>
      </div>

      {cartLoading && cart.items.length === 0 ? (
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      ) : cart.items.length === 0 ? (
        <Card className="border-border bg-card py-14 text-center shadow-xs">
          <CardContent className="flex flex-col items-center gap-4">
            <div className="flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ShoppingBag className="size-8" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-foreground">
                Giỏ hàng đang trống
              </h2>
              <p className="text-sm text-muted-foreground">
                Hãy khám phá các sản phẩm công nghệ và thêm vào giỏ hàng của bạn.
              </p>
            </div>
            <Link href="/">
              <Button variant="default" size="lg" className="mt-2 cursor-pointer">
                Tiếp tục mua sắm
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {cart.items.map((item) => {
              const isBusy = busyProductId === item.productId
              const isDiscontinued = item.status !== "ACTIVE"
              const isOutOfStock = item.stock < item.quantity

              return (
                <Card
                  key={item.productId}
                  className="border-border bg-card shadow-xs"
                >
                  <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                    <Link
                      href={`/product-detail/${item.productId}`}
                      className="relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-white p-2"
                    >
                      {item.thumbnail ? (
                        <Image
                          src={item.thumbnail}
                          alt={item.productName}
                          width={96}
                          height={96}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          Không có ảnh
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        href={`/product-detail/${item.productId}`}
                        className="line-clamp-2 font-semibold text-foreground hover:text-primary"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        SKU: {item.sku} • Kho còn: {item.stock}
                      </p>
                      <p className="text-sm font-bold text-red-500">
                        {formatVnd(item.unitPrice)}
                      </p>
                      {isDiscontinued && (
                        <p className="text-xs font-medium text-destructive">
                          Sản phẩm hiện đã ngừng bán. Vui lòng xóa khỏi giỏ.
                        </p>
                      )}
                      {!isDiscontinued && isOutOfStock && (
                        <p className="text-xs font-medium text-destructive">
                          Số lượng vượt quá tồn kho hiện có ({item.stock}).
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex items-center gap-1 rounded-full border border-border bg-background p-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Giảm số lượng ${item.productName}`}
                          disabled={isBusy || item.quantity <= 1}
                          onClick={() =>
                            handleUpdateQty(item.productId, item.quantity - 1)
                          }
                        >
                          <MinusIcon className="size-3.5" />
                        </Button>
                        <span
                          className="min-w-8 text-center text-sm font-semibold"
                          aria-label="Số lượng"
                        >
                          {item.quantity}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Tăng số lượng ${item.productName}`}
                          disabled={isBusy || item.quantity >= item.stock}
                          onClick={() =>
                            handleUpdateQty(item.productId, item.quantity + 1)
                          }
                        >
                          <PlusIcon className="size-3.5" />
                        </Button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-base font-bold text-foreground">
                          {formatVnd(item.lineTotal)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Xóa ${item.productName}`}
                          disabled={isBusy}
                          onClick={() => handleRemove(item.productId)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="lg:col-span-4">
            <Card className="sticky top-24 border-border bg-card shadow-xs">
              <CardHeader>
                <CardTitle className="text-lg">Tóm tắt giỏ hàng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Tạm tính ({cart.totalItems} sản phẩm)
                  </span>
                  <span className="font-semibold text-foreground">
                    {formatVnd(cart.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    Phí vận chuyển dự kiến
                  </span>
                  <span className="font-medium text-foreground">
                    {formatVnd(20000)}
                  </span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">
                    Tổng cộng dự kiến
                  </span>
                  <span className="text-xl font-bold text-red-500">
                    {formatVnd(Number(cart.totalAmount) + 20000)}
                  </span>
                </div>

                {hasUnavailableItem && (
                  <p role="alert" className="text-xs text-destructive">
                    Vui lòng điều chỉnh hoặc xóa sản phẩm không đủ tồn kho /
                    ngừng bán trước khi đặt hàng.
                  </p>
                )}

                <Button
                  type="button"
                  size="lg"
                  className="w-full cursor-pointer gap-2"
                  disabled={hasUnavailableItem || cart.items.length === 0}
                  onClick={() => router.push("/checkout")}
                >
                  <span>Tiến hành đặt hàng</span>
                  <ArrowRight className="size-4" />
                </Button>

                <Link href="/" className="block">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full cursor-pointer"
                  >
                    Tiếp tục mua sắm
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </section>
  )
}
