"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  ChevronRight,
  LogIn,
  ShoppingCart,
  Trash2,
} from "lucide-react"
import { toast } from "react-toastify"
import { useAuth } from "@/context/auth-context"
import { useCart } from "@/context/cart-context"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { CartCheckoutDialog } from "@/components/cart/CartCheckoutDialog"
import { CartConfirmDialog } from "@/components/cart/CartConfirmDialog"
import { CartProductThumbnail } from "@/components/cart/CartProductThumbnail"
import { CartQuantityStepper } from "@/components/cart/CartQuantityStepper"
import { CartSkeleton } from "@/components/cart/CartSkeleton"
import {
  formatVnd,
  isCartItemPurchasable,
  type ConfirmAction,
} from "@/types/cart.type"

export function CartPageClient() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading: isAuthLoading } = useAuth()
  const {
    items,
    selectedIds,
    totalQuantity,
    selectedSummary,
    warnings,
    isLoading,
    pendingItemIds,
    isClearing,
    updateQuantity,
    removeItem,
    removeSelectedItems,
    clearCart,
    toggleSelect,
    toggleSelectAll,
  } = useCart()

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [isCheckoutDismissed, setIsCheckoutDismissed] = useState(false)

  const purchasableItems = useMemo(
    () => items.filter(isCartItemPurchasable),
    [items]
  )

  const selectedItems = useMemo(() => {
    const selectedSet = new Set(selectedIds)
    return items.filter(
      (item) => selectedSet.has(item.productId) && isCartItemPurchasable(item)
    )
  }, [items, selectedIds])

  const allSelected =
    purchasableItems.length > 0 &&
    selectedIds.length === purchasableItems.length

  const checkoutDialogOpen =
    isCheckoutOpen ||
    (!isCheckoutDismissed &&
      !isLoading &&
      !isAuthLoading &&
      Boolean(user) &&
      searchParams.get("checkout") === "1" &&
      selectedSummary.count > 0)

  const handleCheckoutDialogChange = (open: boolean) => {
    setIsCheckoutOpen(open)
    if (!open) {
      setIsCheckoutDismissed(true)
      if (searchParams.get("checkout") === "1") {
        router.replace("/cart")
      }
    }
  }

  const handleCheckout = () => {
    if (selectedSummary.count === 0) {
      toast.warning("Vui lòng chọn ít nhất 1 sản phẩm còn hàng để đặt hàng.")
      return
    }
    if (!user) {
      toast.info("Vui lòng đăng nhập để tiến hành đặt hàng.")
      router.push("/login?redirect=/cart")
      return
    }
    setIsCheckoutOpen(true)
  }

  const handleConfirmAction = async () => {
    if (confirmAction === "all") {
      await clearCart()
    } else if (confirmAction === "selected") {
      await removeSelectedItems()
    }
    setConfirmAction(null)
  }

  if (isLoading || isAuthLoading) {
    return <CartSkeleton />
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-6 pb-28 sm:px-6 lg:py-10 lg:pb-10">
      {/* Breadcrumb & Tiêu đề */}
      <div className="mb-6 space-y-2">
        <nav
          aria-label="Điều hướng"
          className="flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Trang chủ
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="font-medium text-foreground">Giỏ hàng</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Giỏ hàng của bạn
            </h1>
            <Badge variant="secondary" className="text-xs tabular-nums sm:text-sm">
              {totalQuantity} sản phẩm
            </Badge>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            <span>Tiếp tục mua sắm</span>
          </Link>
        </div>
      </div>

      {/* Guest banner */}
      {!user && items.length > 0 && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <LogIn className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="text-sm">
              <p className="font-semibold text-foreground">
                Bạn đang mua sắm với tư cách khách
              </p>
              <p className="text-muted-foreground">
                Đăng nhập để tự động gộp giỏ hàng vào tài khoản và tiến hành đặt
                hàng nhanh hơn.
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="shrink-0"
            onClick={() => router.push("/login?redirect=/cart")}
          >
            Đăng nhập ngay
          </Button>
        </div>
      )}

      {/* Warnings banner */}
      {warnings.length > 0 && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold">
              Một số sản phẩm trong giỏ hàng cần được kiểm tra lại:
            </p>
            <ul className="list-inside list-disc text-xs sm:text-sm">
              {warnings.map((w, index) => (
                <li key={`${w.productId}-${index}`}>{w.message}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Empty state */}
      {items.length === 0 ? (
        <Card className="border-border py-14 text-center">
          <CardContent className="flex flex-col items-center justify-center gap-4">
            <div className="flex size-20 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <ShoppingCart className="size-10" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-foreground">
                Giỏ hàng của bạn đang trống
              </h2>
              <p className="max-w-md text-sm text-muted-foreground">
                Chưa có sản phẩm nào trong giỏ hàng. Hãy khám phá các mẫu PC,
                Laptop và linh kiện chính hãng đang có ưu đãi hấp dẫn.
              </p>
            </div>
            <Link href="/">
              <Button size="lg" className="mt-2 px-6">
                Khám phá sản phẩm ngay
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Cột trái (8 cột): Toolbar + Danh sách */}
          <div className="space-y-4 lg:col-span-8">
            {/* Toolbar chọn tất cả & xóa */}
            <Card size="sm" className="border-border">
              <CardContent className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-3 text-sm font-medium text-foreground select-none">
                  <Checkbox
                    checked={allSelected}
                    disabled={purchasableItems.length === 0}
                    onCheckedChange={() => toggleSelectAll()}
                    aria-label="Chọn tất cả sản phẩm còn hàng"
                  />
                  <span>
                    Chọn tất cả ({selectedSummary.count}/{purchasableItems.length}{" "}
                    sản phẩm)
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  {selectedIds.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isClearing}
                      onClick={() => setConfirmAction("selected")}
                      className="text-destructive hover:text-destructive"
                    >
                      Xóa đã chọn ({selectedIds.length})
                    </Button>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isClearing}
                    onClick={() => setConfirmAction("all")}
                    className="gap-1.5 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                    <span>Xóa tất cả</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Desktop Table (md+) */}
            <Card size="sm" className="hidden border-border md:block">
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="w-12 pl-4">
                        <span className="sr-only">Chọn</span>
                      </TableHead>
                      <TableHead>Sản phẩm</TableHead>
                      <TableHead className="text-right">Đơn giá</TableHead>
                      <TableHead className="text-center">Số lượng</TableHead>
                      <TableHead className="text-right">Thành tiền</TableHead>
                      <TableHead className="w-14 pr-4 text-right">
                        <span className="sr-only">Xóa</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item) => {
                      const purchasable = isCartItemPurchasable(item)
                      const isSelected =
                        purchasable && selectedIds.includes(item.productId)
                      const isPending = pendingItemIds.includes(item.productId)
                      const isUnavailable =
                        item.status !== "ACTIVE" || item.stock <= 0
                      const hasWarning = item.warnings.length > 0

                      return (
                        <TableRow
                          key={item.productId}
                          data-state={isSelected ? "selected" : undefined}
                          className={isUnavailable ? "opacity-75" : undefined}
                        >
                          <TableCell className="pl-4">
                            <Checkbox
                              checked={isSelected}
                              disabled={!purchasable || isPending}
                              onCheckedChange={() =>
                                toggleSelect(item.productId)
                              }
                              aria-label={`Chọn ${item.productName}`}
                            />
                          </TableCell>

                          <TableCell className="whitespace-normal">
                            <div className="flex items-start gap-3">
                              <CartProductThumbnail
                                productId={item.productId}
                                productName={item.productName}
                                thumbnail={item.thumbnail}
                                className="size-20"
                                sizes="80px"
                              />
                              <div className="min-w-0 space-y-1.5">
                                <Link
                                  href={`/product-detail/${item.productId}`}
                                  className="line-clamp-2 font-semibold text-foreground transition-colors hover:text-primary"
                                >
                                  {item.productName}
                                </Link>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {item.discount_percent > 0 && (
                                    <Badge variant="destructive">
                                      -{item.discount_percent}%
                                    </Badge>
                                  )}
                                  {isUnavailable ? (
                                    <Badge variant="destructive">
                                      {item.status === "DISCONTINUED"
                                        ? "Ngừng kinh doanh"
                                        : "Hết hàng"}
                                    </Badge>
                                  ) : (
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                      Còn {item.stock} sản phẩm
                                    </span>
                                  )}
                                </div>

                                {hasWarning && (
                                  <p className="flex items-center gap-1 text-xs text-destructive">
                                    <AlertTriangle className="size-3.5 shrink-0" />
                                    <span>{item.warnings[0]}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="text-right tabular-nums">
                            <div className="font-semibold text-red-500 dark:text-red-400">
                              {formatVnd(item.unitPrice)}
                            </div>
                            {item.unitPrice < item.price && (
                              <div className="text-xs text-muted-foreground line-through">
                                {formatVnd(item.price)}
                              </div>
                            )}
                          </TableCell>

                          <TableCell className="text-center">
                            <div className="inline-flex justify-center">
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
                            </div>
                          </TableCell>

                          <TableCell className="text-right font-bold text-foreground tabular-nums">
                            {formatVnd(item.subtotal)}
                          </TableCell>

                          <TableCell className="pr-4 text-right">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              disabled={isPending}
                              onClick={() => void removeItem(item.productId)}
                              aria-label={`Xóa ${item.productName}`}
                              className="text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Mobile Vertical Cards (< md) */}
            <div className="space-y-3 md:hidden">
              {items.map((item) => {
                const purchasable = isCartItemPurchasable(item)
                const isSelected =
                  purchasable && selectedIds.includes(item.productId)
                const isPending = pendingItemIds.includes(item.productId)
                const isUnavailable =
                  item.status !== "ACTIVE" || item.stock <= 0

                return (
                  <Card
                    key={item.productId}
                    size="sm"
                    className={
                      isUnavailable
                        ? "border-border opacity-80"
                        : "border-border"
                    }
                  >
                    <CardContent className="space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="pt-1">
                          <Checkbox
                            checked={isSelected}
                            disabled={!purchasable || isPending}
                            onCheckedChange={() => toggleSelect(item.productId)}
                            aria-label={`Chọn ${item.productName}`}
                          />
                        </div>

                        <CartProductThumbnail
                          productId={item.productId}
                          productName={item.productName}
                          thumbnail={item.thumbnail}
                          className="size-20"
                          sizes="80px"
                        />

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              href={`/product-detail/${item.productId}`}
                              className="line-clamp-2 text-sm leading-snug font-semibold text-foreground hover:text-primary"
                            >
                              {item.productName}
                            </Link>

                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-lg"
                              disabled={isPending}
                              onClick={() => void removeItem(item.productId)}
                              aria-label={`Xóa ${item.productName}`}
                              className="size-10 shrink-0 text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-4" />
                            </Button>
                          </div>

                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-base font-bold text-red-500 tabular-nums dark:text-red-400">
                              {formatVnd(item.unitPrice)}
                            </span>
                            {item.unitPrice < item.price && (
                              <span className="text-xs text-muted-foreground line-through tabular-nums">
                                {formatVnd(item.price)}
                              </span>
                            )}
                            {item.discount_percent > 0 && (
                              <Badge variant="destructive">
                                -{item.discount_percent}%
                              </Badge>
                            )}
                          </div>

                          {isUnavailable ? (
                            <Badge variant="destructive">
                              {item.status === "DISCONTINUED"
                                ? "Ngừng kinh doanh"
                                : "Hết hàng"}
                            </Badge>
                          ) : (
                            <p className="text-xs text-muted-foreground tabular-nums">
                              Còn {item.stock} sản phẩm
                            </p>
                          )}
                        </div>
                      </div>

                      {item.warnings.length > 0 && (
                        <div className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-2 text-xs text-destructive">
                          <AlertTriangle className="size-3.5 shrink-0" />
                          <span>{item.warnings[0]}</span>
                        </div>
                      )}

                      <Separator />

                      <div className="flex items-center justify-between gap-3">
                        <CartQuantityStepper
                          quantity={item.quantity}
                          stock={item.stock}
                          disabled={isUnavailable}
                          isPending={isPending}
                          size="touch"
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

                        <div className="text-right">
                          <p className="text-[11px] text-muted-foreground">
                            Thành tiền
                          </p>
                          <p className="text-base font-bold text-foreground tabular-nums">
                            {formatVnd(item.subtotal)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>

          {/* Cột phải (4 cột - PC sticky summary) */}
          <div className="hidden lg:col-span-4 lg:block">
            <Card className="sticky top-24 border-border">
              <CardHeader className="border-b border-border pb-4">
                <CardTitle className="text-lg font-bold">
                  Tóm tắt đơn hàng
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Sản phẩm đã chọn</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {selectedSummary.count} sản phẩm (
                      {selectedSummary.totalQuantity} món)
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Tổng tiền hàng</span>
                    <span className="font-medium text-foreground tabular-nums">
                      {formatVnd(selectedSummary.originalTotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Tiết kiệm khuyến mãi</span>
                    <span className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                      {selectedSummary.discountAmount > 0
                        ? `-${formatVnd(selectedSummary.discountAmount)}`
                        : formatVnd(0)}
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex items-baseline justify-between">
                  <span className="text-base font-semibold text-foreground">
                    Tạm tính
                  </span>
                  <span className="text-2xl font-extrabold text-red-500 tabular-nums dark:text-red-400">
                    {formatVnd(selectedSummary.subtotal)}
                  </span>
                </div>

                <Button
                  type="button"
                  size="lg"
                  disabled={selectedSummary.count === 0}
                  onClick={handleCheckout}
                  className="h-12 w-full text-base font-bold"
                >
                  {user
                    ? `Tiến hành đặt hàng (${selectedSummary.count})`
                    : "Đăng nhập để đặt hàng"}
                </Button>

                {!user && (
                  <p className="text-center text-xs text-muted-foreground">
                    Bạn sẽ được chuyển về lại giỏ hàng sau khi đăng nhập.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Checkout Bar */}
      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
          <div className="mx-auto flex max-w-360 items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Tạm tính ({selectedSummary.count} sản phẩm)</span>
              </div>
              <p className="truncate text-lg font-extrabold text-red-500 tabular-nums dark:text-red-400">
                {formatVnd(selectedSummary.subtotal)}
              </p>
              {selectedSummary.discountAmount > 0 && (
                <p className="text-[11px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                  Tiết kiệm {formatVnd(selectedSummary.discountAmount)}
                </p>
              )}
            </div>

            <Button
              type="button"
              disabled={selectedSummary.count === 0}
              onClick={handleCheckout}
              className="min-h-11 shrink-0 px-5 font-bold"
            >
              Đặt hàng ({selectedSummary.totalQuantity} sản phẩm)
            </Button>
          </div>
        </div>
      )}

      {/* Dialog xác nhận xóa */}
      <CartConfirmDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null)
        }}
        title={
          confirmAction === "all"
            ? "Xóa toàn bộ giỏ hàng?"
            : "Xóa các sản phẩm đã chọn?"
        }
        description={
          confirmAction === "all"
            ? `Bạn có chắc muốn xóa tất cả ${items.length} sản phẩm khỏi giỏ hàng không? Thao tác này không thể hoàn tác.`
            : `Bạn có chắc muốn xóa ${selectedIds.length} sản phẩm đã chọn khỏi giỏ hàng không?`
        }
        confirmLabel="Xóa ngay"
        isLoading={isClearing}
        onConfirm={handleConfirmAction}
      />

      {/* Dialog chuẩn bị thanh toán */}
      <CartCheckoutDialog
        open={checkoutDialogOpen}
        onOpenChange={handleCheckoutDialogChange}
        selectedItems={selectedItems}
        summary={selectedSummary}
        customerName={user?.full_name}
      />
    </section>
  )
}
