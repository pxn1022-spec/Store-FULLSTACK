"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  ArrowRight,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react"
import { toast } from "react-toastify"
import { useAuth } from "@/context/auth-context"
import { useCart } from "@/context/cart-context"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { CartProductThumbnail } from "@/components/cart/CartProductThumbnail"
import { CartQuantityStepper } from "@/components/cart/CartQuantityStepper"
import { formatVnd, isCartItemPurchasable } from "@/types/cart.type"

export function CartDrawer() {
  const router = useRouter()
  const { user } = useAuth()
  const {
    items,
    selectedIds,
    selectedSummary,
    totalQuantity,
    discountAmount,
    subtotal,
    isLoading,
    pendingItemIds,
    isDrawerOpen,
    setDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart()

  const handleCheckout = () => {
    closeDrawer()
    if (!user) {
      toast.info("Vui lòng đăng nhập để tiến hành thanh toán.")
      router.push("/login?redirect=/cart")
      return
    }
    const selectedSet = new Set(selectedIds)
    const productIds = items
      .filter((item) => selectedSet.has(item.productId) && isCartItemPurchasable(item))
      .map((item) => item.productId)
    router.push(productIds.length ? `/checkout?productIds=${productIds.join(",")}` : "/cart")
  }

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent
        side="right"
        className="flex h-full w-full max-w-full flex-col bg-background p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md"
      >
        <SheetHeader className="shrink-0 border-b border-border px-4 py-4 pr-12 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="size-5 text-primary" />
            <SheetTitle className="text-lg font-bold">
              Giỏ hàng của bạn
            </SheetTitle>
            <Badge variant="secondary" className="tabular-nums">
              {totalQuantity} sản phẩm
            </Badge>
          </div>
          <SheetDescription className="sr-only">
            Xem nhanh các sản phẩm trong giỏ hàng và điều chỉnh số lượng.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          {isLoading && items.length === 0 ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex gap-3 rounded-xl border border-border bg-card p-3"
                >
                  <Skeleton className="size-16 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-8 w-28" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full min-h-72 flex-col items-center justify-center px-4 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ShoppingBag className="size-8" />
              </div>
              <h3 className="text-base font-semibold text-foreground">
                Giỏ hàng của bạn đang trống
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-muted-foreground">
                Hãy khám phá thêm laptop, PC và linh kiện chính hãng để thêm vào
                giỏ hàng.
              </p>
              <Button
                type="button"
                className="mt-5"
                onClick={closeDrawer}
              >
                Tiếp tục mua sắm
              </Button>
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const isPending = pendingItemIds.includes(item.productId)
                const isUnavailable =
                  item.status !== "ACTIVE" || item.stock <= 0
                const hasStockIssue =
                  isUnavailable || item.quantity > item.stock

                return (
                  <li
                    key={item.productId}
                    className="rounded-xl border border-border bg-card p-3 transition-colors"
                  >
                    <div className="flex gap-3">
                      <CartProductThumbnail
                        productId={item.productId}
                        productName={item.productName}
                        thumbnail={item.thumbnail}
                        className="size-16 sm:size-20"
                        sizes="80px"
                        onNavigate={closeDrawer}
                      />

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/product-detail/${item.productId}`}
                            onClick={closeDrawer}
                            className="line-clamp-2 text-sm leading-snug font-semibold text-foreground transition-colors hover:text-primary"
                          >
                            {item.productName}
                          </Link>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            disabled={isPending}
                            onClick={() => void removeItem(item.productId)}
                            aria-label={`Xóa ${item.productName}`}
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>

                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-bold text-red-500 tabular-nums dark:text-red-400">
                            {formatVnd(item.unitPrice)}
                          </span>
                          {item.unitPrice < item.price && (
                            <span className="text-xs text-muted-foreground line-through tabular-nums">
                              {formatVnd(item.price)}
                            </span>
                          )}
                          {item.discount_percent > 0 && (
                            <Badge variant="destructive" className="h-4 px-1.5 text-[10px]">
                              -{item.discount_percent}%
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <CartQuantityStepper
                            quantity={item.quantity}
                            stock={item.stock}
                            disabled={isUnavailable}
                            isPending={isPending}
                            size="sm"
                            onDecrease={() =>
                              void updateQuantity(
                                item.productId,
                                item.quantity - 1
                              )
                            }
                            onIncrease={() =>
                              void updateQuantity(
                                item.productId,
                                item.quantity + 1
                              )
                            }
                          />

                          <span className="text-xs font-semibold text-foreground tabular-nums sm:text-sm">
                            {formatVnd(item.subtotal)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {hasStockIssue && (
                      <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
                        <AlertTriangle className="size-3.5 shrink-0" />
                        <span>
                          {item.warnings[0] ||
                            (item.status === "DISCONTINUED"
                              ? "Sản phẩm đã ngừng kinh doanh."
                              : item.stock <= 0
                                ? "Sản phẩm hiện đã hết hàng."
                                : `Chỉ còn ${item.stock} sản phẩm trong kho.`)}
                        </span>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <SheetFooter className="shrink-0 border-t border-border bg-card px-4 py-4 sm:px-6">
            <div className="space-y-2">
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Tiết kiệm khuyến mãi</span>
                  <span className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                    -{formatVnd(discountAmount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Tạm tính
                </span>
                <span className="text-lg font-extrabold text-red-500 tabular-nums dark:text-red-400">
                  {formatVnd(subtotal)}
                </span>
              </div>
            </div>

            <Separator className="my-1" />

            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                className="h-10 w-full"
                onClick={() => {
                  closeDrawer()
                  router.push("/cart")
                }}
              >
                Xem giỏ hàng
              </Button>

              <Button
                type="button"
                className="h-10 w-full gap-1.5"
                disabled={isLoading || selectedSummary.count === 0}
                onClick={handleCheckout}
              >
                <span>Thanh toán</span>
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
