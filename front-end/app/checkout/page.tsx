"use client"

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import { AlertCircle, ArrowLeft, Info, ShieldCheck } from "lucide-react"
import { toast } from "react-toastify"
import { useAuth } from "@/context/auth-context"
import { useCart } from "@/context/cart-context"
import {
  createOrderApi,
  getPaymentMethodsApi,
  getUserProfileApi,
  previewOrderApi,
} from "@/lib/api/orders"
import type {
  OrderSource,
  OrderSummary,
  PaymentMethod,
} from "@/types/order.type"
import { OrderStepper } from "@/components/checkout/OrderStepper"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import Spinner from "@/components/ui/Spinner"

function formatVnd(value: string | number) {
  return `${Number(value || 0).toLocaleString("vi-VN")} đ`
}

interface FormErrors {
  receiverName?: string
  receiverPhone?: string
  shippingAddress?: string
  note?: string
  paymentMethodId?: string
}

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading: authLoading } = useAuth()
  const { refreshCart } = useCart()

  const mode = searchParams.get("mode")
  const buyNowProductId = Number(searchParams.get("productId"))
  const buyNowQuantity = Number(searchParams.get("quantity"))
  const productIdsParam = searchParams.get("productIds")
  const productIds = useMemo(
    () => productIdsParam === null ? undefined : productIdsParam.split(",").map(Number),
    [productIdsParam]
  )

  const isBuyNow = mode === "buy_now"
  const buyNowInvalid =
    isBuyNow &&
    (!Number.isInteger(buyNowProductId) ||
      buyNowProductId < 1 ||
      !Number.isInteger(buyNowQuantity) ||
      buyNowQuantity < 1)
  const selectionInvalid = !isBuyNow && productIds !== undefined &&
    (productIds.some((id) => !Number.isSafeInteger(id) || id < 1) ||
      new Set(productIds).size !== productIds.length)

  const source: OrderSource = isBuyNow ? "BUY_NOW" : "CART"

  const [summary, setSummary] = useState<OrderSummary | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [loadingPage, setLoadingPage] = useState(true)
  const [pageError, setPageError] = useState<string | null>(null)

  const [receiverName, setReceiverName] = useState("")
  const [receiverPhone, setReceiverPhone] = useState("")
  const [shippingAddress, setShippingAddress] = useState("")
  const [note, setNote] = useState("")
  const [paymentMethodId, setPaymentMethodId] = useState<number | null>(null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [priceChangedNotice, setPriceChangedNotice] = useState<string | null>(
    null
  )
  const [submitting, setSubmitting] = useState(false)

  // Không ghi đè trường người dùng đã sửa nếu fetch lại user
  const dirtyRef = useRef({ receiverName: false, receiverPhone: false })
  // Giữ nguyên Idempotency-Key cho cùng một nội dung đặt hàng khi retry
  const idempotencyKeyRef = useRef<string | null>(null)

  const resetIdempotencyKey = useCallback(() => {
    idempotencyKeyRef.current = null
  }, [])

  const currentCheckoutUrl = useMemo(() => {
    const qs = searchParams.toString()
    return qs ? `/checkout?${qs}` : "/checkout"
  }, [searchParams])

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(currentCheckoutUrl)}`
      )
    }
  }, [authLoading, user, router, currentCheckoutUrl])

  useEffect(() => {
    if (authLoading || !user) return
    if (buyNowInvalid || selectionInvalid) {
      setPageError("Thông tin sản phẩm mua ngay không hợp lệ.")
      setLoadingPage(false)
      return
    }

    let cancelled = false
    const loadData = async () => {
      setLoadingPage(true)
      setPageError(null)
      try {
        const [profile, methods, preview] = await Promise.all([
          getUserProfileApi(),
          getPaymentMethodsApi(),
          previewOrderApi(
            isBuyNow
              ? {
                  source: "BUY_NOW",
                  productId: buyNowProductId,
                  quantity: buyNowQuantity,
                }
              : { source: "CART", productIds }
          ),
        ])

        if (cancelled) return

        if (!dirtyRef.current.receiverName) {
          setReceiverName(profile.full_name || "")
        }
        if (!dirtyRef.current.receiverPhone) {
          setReceiverPhone(profile.phone || "")
        }

        setPaymentMethods(methods)
        if (methods.length > 0) {
          setPaymentMethodId((prev) => prev ?? methods[0].id)
        }
        setSummary(preview)
      } catch (error) {
        if (cancelled) return
        let msg = "Không thể tải thông tin đặt hàng."
        if (axios.isAxiosError(error) && error.response?.data?.message) {
          msg = Array.isArray(error.response.data.message)
            ? error.response.data.message.join(", ")
            : error.response.data.message
        }
        setPageError(msg)
      } finally {
        if (!cancelled) setLoadingPage(false)
      }
    }

    void loadData()
    return () => {
      cancelled = true
    }
  }, [
    authLoading,
    user,
    isBuyNow,
    buyNowInvalid,
    selectionInvalid,
    productIds,
    buyNowProductId,
    buyNowQuantity,
  ])

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {}
    if (!receiverName.trim()) {
      nextErrors.receiverName = "Vui lòng nhập họ và tên người nhận."
    } else if (receiverName.trim().length > 100) {
      nextErrors.receiverName = "Họ và tên tối đa 100 ký tự."
    }

    const phone = receiverPhone.trim()
    if (!phone) {
      nextErrors.receiverPhone = "Vui lòng nhập số điện thoại."
    } else if (!/^\d{10,12}$/.test(phone)) {
      nextErrors.receiverPhone = "Số điện thoại phải gồm 10 đến 12 chữ số."
    }

    if (!shippingAddress.trim()) {
      nextErrors.shippingAddress = "Vui lòng nhập địa chỉ giao hàng."
    }

    if (!note.trim()) {
      nextErrors.note =
        "Ghi chú đơn hàng là bắt buộc (không được để trống hoặc chỉ khoảng trắng)."
    }

    if (!paymentMethodId) {
      nextErrors.paymentMethodId = "Vui lòng chọn phương thức thanh toán."
    }

    return nextErrors
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || !summary) return

    setSubmitError(null)
    setPriceChangedNotice(null)

    const validationErrors = validateForm()
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`
    }

    setSubmitting(true)
    try {
      const order = await createOrderApi(
        {
          source,
          ...(!isBuyNow ? { productIds } : {}),
          ...(isBuyNow
            ? { productId: buyNowProductId, quantity: buyNowQuantity }
            : {}),
          paymentMethodId: paymentMethodId!,
          receiverName: receiverName.trim(),
          receiverPhone: receiverPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          note: note.trim(),
          expectedItems: summary.items.map((item) => ({
            productId: item.productId,
            unitPrice: item.unitPrice,
          })),
        },
        idempotencyKeyRef.current
      )

      if (!isBuyNow) {
        await refreshCart()
      }

      toast.success("Đặt hàng thành công!")
      router.push(`/orders/${encodeURIComponent(order.orderCode)}?created=1`)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const data = error.response.data as {
          code?: string
          message?: string | string[]
          updatedSummary?: OrderSummary
        }

        if (
          error.response.status === 409 &&
          data?.code === "PRICE_CHANGED" &&
          data.updatedSummary
        ) {
          setSummary(data.updatedSummary)
          setPriceChangedNotice(
            typeof data.message === "string"
              ? data.message
              : "Giá sản phẩm đã thay đổi. Vui lòng kiểm tra lại giá mới và bấm Đặt hàng để xác nhận."
          )
          resetIdempotencyKey()
          return
        }

        if (error.response.status >= 400 && error.response.status < 500) {
          resetIdempotencyKey()
        }

        const msg = Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || "Không thể tạo đơn hàng. Vui lòng thử lại."
        setSubmitError(msg)
      } else {
        // Lỗi mạng / timeout không rõ kết quả: giữ nguyên idempotencyKey để retry an toàn
        setSubmitError(
          "Không thể kết nối máy chủ. Bạn có thể bấm Đặt hàng lại để thử tiếp."
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || (!user && !authLoading)) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12">
        <Spinner />
      </section>
    )
  }

  if (loadingPage) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12">
        <Spinner />
      </section>
    )
  }

  if (pageError || !summary || summary.items.length === 0) {
    return (
      <section className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10">
        <OrderStepper currentStep={2} />
        <Card className="border-border bg-card py-10 text-center shadow-xs">
          <CardContent className="flex flex-col items-center gap-4">
            <AlertCircle
              className="size-10 text-destructive"
              aria-hidden="true"
            />
            <h1 className="text-xl font-bold text-foreground">
              Không thể tiến hành đặt hàng
            </h1>
            <p className="max-w-md text-sm text-muted-foreground">
              {pageError || "Giỏ hàng của bạn hiện đang trống."}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/cart">
                <Button variant="outline" className="cursor-pointer">
                  Về giỏ hàng
                </Button>
              </Link>
              <Link href="/">
                <Button variant="default" className="cursor-pointer">
                  Tiếp tục mua sắm
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    )
  }

  return (
    <section className="mx-auto min-h-[75vh] max-w-6xl px-4 py-8">
      <OrderStepper currentStep={2} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Xác nhận đặt hàng
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isBuyNow
              ? "Đặt hàng nhanh cho sản phẩm đã chọn (không làm thay đổi giỏ hàng)."
              : "Đặt hàng cho toàn bộ sản phẩm trong giỏ hàng của bạn."}
          </p>
        </div>
        <Link
          href={isBuyNow ? `/product-detail/${buyNowProductId}` : "/cart"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          <span>{isBuyNow ? "Quay lại sản phẩm" : "Quay lại giỏ hàng"}</span>
        </Link>
      </div>

      {priceChangedNotice && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Giá sản phẩm đã cập nhật</p>
            <p>{priceChangedNotice}</p>
          </div>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{submitError}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        {/* Cột trái: Form thông tin người nhận & phương thức */}
        <div className="space-y-6 lg:col-span-7">
          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Thông tin người nhận</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="receiverName">
                  Họ và tên <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="receiverName"
                  name="receiverName"
                  value={receiverName}
                  onChange={(e) => {
                    dirtyRef.current.receiverName = true
                    setReceiverName(e.target.value)
                    resetIdempotencyKey()
                  }}
                  placeholder="Nhập họ và tên người nhận"
                  aria-invalid={Boolean(errors.receiverName)}
                  aria-describedby={
                    errors.receiverName ? "receiverName-error" : undefined
                  }
                />
                {errors.receiverName && (
                  <p
                    id="receiverName-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {errors.receiverName}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="receiverPhone">
                  Số điện thoại <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="receiverPhone"
                  name="receiverPhone"
                  type="tel"
                  value={receiverPhone}
                  onChange={(e) => {
                    dirtyRef.current.receiverPhone = true
                    setReceiverPhone(e.target.value)
                    resetIdempotencyKey()
                  }}
                  placeholder="Ví dụ: 0912345678"
                  aria-invalid={Boolean(errors.receiverPhone)}
                  aria-describedby={
                    errors.receiverPhone ? "receiverPhone-error" : undefined
                  }
                />
                {errors.receiverPhone && (
                  <p
                    id="receiverPhone-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {errors.receiverPhone}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="shippingAddress">
                  Địa chỉ giao hàng <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="shippingAddress"
                  name="shippingAddress"
                  rows={3}
                  value={shippingAddress}
                  onChange={(e) => {
                    setShippingAddress(e.target.value)
                    resetIdempotencyKey()
                  }}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  aria-invalid={Boolean(errors.shippingAddress)}
                  aria-describedby={
                    errors.shippingAddress
                      ? "shippingAddress-error"
                      : undefined
                  }
                />
                {errors.shippingAddress && (
                  <p
                    id="shippingAddress-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {errors.shippingAddress}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="note">
                  Ghi chú đơn hàng <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="note"
                  name="note"
                  rows={2}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value)
                    resetIdempotencyKey()
                  }}
                  placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi giao..."
                  aria-invalid={Boolean(errors.note)}
                  aria-describedby={errors.note ? "note-error" : undefined}
                />
                {errors.note && (
                  <p
                    id="note-error"
                    role="alert"
                    className="text-xs text-destructive"
                  >
                    {errors.note}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Phương thức thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <RadioGroup
                value={paymentMethodId ? String(paymentMethodId) : ""}
                onValueChange={(val) => {
                  setPaymentMethodId(Number(val))
                  resetIdempotencyKey()
                }}
                className="space-y-3"
              >
                {paymentMethods.map((method) => (
                  <Label
                    key={method.id}
                    htmlFor={`pm-${method.id}`}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3.5 transition-colors hover:bg-muted/40 has-[[data-checked]]:border-primary has-[[data-checked]]:bg-primary/5"
                  >
                    <RadioGroupItem
                      id={`pm-${method.id}`}
                      value={String(method.id)}
                      className="mt-0.5"
                    />
                    <div className="space-y-0.5">
                      <span className="block text-sm font-semibold text-foreground">
                        {method.method_name}
                      </span>
                      {method.description && (
                        <span className="block text-xs text-muted-foreground">
                          {method.description}
                        </span>
                      )}
                    </div>
                  </Label>
                ))}
              </RadioGroup>

              {errors.paymentMethodId && (
                <p role="alert" className="text-xs text-destructive">
                  {errors.paymentMethodId}
                </p>
              )}

              <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" />
                <p>
                  Phương thức thanh toán được ghi nhận cùng đơn hàng. Website
                  chưa hỗ trợ thanh toán trực tuyến.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Cột phải: Tóm tắt đơn hàng */}
        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Tóm tắt đơn hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="divide-y divide-border">
                {summary.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1">
                      {item.thumbnail ? (
                        <Image
                          src={item.thumbnail}
                          alt={item.productName}
                          width={56}
                          height={56}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-muted-foreground">
                          No img
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-medium text-foreground">
                        {item.productName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatVnd(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-foreground">
                      {formatVnd(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <Separator />

              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tiền hàng</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(summary.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(summary.shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Giảm giá</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(summary.discountAmount)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-foreground">
                  Tổng thanh toán
                </span>
                <span className="text-2xl font-bold text-red-500">
                  {formatVnd(summary.finalAmount)}
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full cursor-pointer gap-2 text-base font-bold"
              >
                {submitting ? (
                  <>
                    <Spinner />
                    <span>Đang xử lý đơn hàng...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="size-5" />
                    <span>Đặt hàng</span>
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </form>
    </section>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex min-h-[60vh] max-w-6xl items-center justify-center px-4 py-12">
          <Spinner />
        </section>
      }
    >
      <CheckoutContent />
    </Suspense>
  )
}
