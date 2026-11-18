"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import axios from "axios"
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Info,
  MapPin,
  Package,
  Phone,
  ShoppingBag,
  User,
} from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { getOrderByCodeApi } from "@/lib/api/orders"
import type { OrderDetail } from "@/types/order.type"
import { OrderStepper } from "@/components/checkout/OrderStepper"
import SpotlightCard from "@/components/react-bits/SpotlightCard"
import { SparklesText } from "@/components/velora/sparkles-text"
import { confettiBurst } from "@/components/velora/confetti"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import Spinner from "@/components/ui/Spinner"

function formatVnd(value: string | number) {
  return `${Number(value || 0).toLocaleString("vi-VN")} đ`
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao hàng",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
}

function OrderDetailContent() {
  const params = useParams<{ orderCode: string }>()
  const searchParams = useSearchParams()
  const router = useRouter()
  const { user, isLoading: authLoading } = useAuth()

  const orderCode = params?.orderCode || ""
  const isJustCreated = searchParams.get("created") === "1"

  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const celebratedRef = useRef(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(
        `/login?callbackUrl=${encodeURIComponent(`/orders/${orderCode}`)}`
      )
    }
  }, [authLoading, user, router, orderCode])

  useEffect(() => {
    if (authLoading || !user || !orderCode) return

    let cancelled = false
    const loadOrder = async () => {
      setLoading(true)
      setErrorMsg(null)
      try {
        const data = await getOrderByCodeApi(orderCode)
        if (!cancelled) {
          setOrder(data)
        }
      } catch (error) {
        if (cancelled) return
        if (axios.isAxiosError(error) && error.response) {
          if (error.response.status === 403) {
            setErrorMsg("Bạn không có quyền xem đơn hàng này.")
          } else if (error.response.status === 404) {
            setErrorMsg("Không tìm thấy đơn hàng yêu cầu.")
          } else {
            setErrorMsg("Không thể tải thông tin đơn hàng.")
          }
        } else {
          setErrorMsg("Không thể kết nối tới máy chủ.")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void loadOrder()
    return () => {
      cancelled = true
    }
  }, [authLoading, user, orderCode])

  useEffect(() => {
    if (!order || !isJustCreated || celebratedRef.current) return
    celebratedRef.current = true
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (!prefersReduced) {
      confettiBurst({
        x: window.innerWidth / 2,
        y: 180,
      })
    }
  }, [order, isJustCreated])

  if (authLoading || (!user && !authLoading) || loading) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-12">
        <Spinner />
      </section>
    )
  }

  if (errorMsg || !order) {
    return (
      <section className="mx-auto min-h-[60vh] max-w-3xl px-4 py-10">
        <Card className="border-border bg-card py-10 text-center shadow-xs">
          <CardContent className="flex flex-col items-center gap-4">
            <AlertCircle
              className="size-10 text-destructive"
              aria-hidden="true"
            />
            <h1 className="text-xl font-bold text-foreground">
              {errorMsg || "Không thể hiển thị đơn hàng"}
            </h1>
            <Link href="/">
              <Button variant="default" className="cursor-pointer">
                Tiếp tục mua sắm
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    )
  }

  return (
    <section className="mx-auto min-h-[75vh] max-w-5xl px-4 py-8">
      <OrderStepper currentStep={3} />

      <SpotlightCard
        theme="light"
        spotlightColor="rgba(16, 185, 129, 0.22)"
        className="mb-6 rounded-2xl border border-emerald-500/30 bg-card p-6 shadow-xs dark:bg-card"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 size-8 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                {isJustCreated ? (
                  <SparklesText count={6}>Đặt hàng thành công</SparklesText>
                ) : (
                  `Chi tiết đơn hàng ${order.orderCode}`
                )}
              </h1>
              <p className="text-sm text-muted-foreground">
                Mã đơn hàng:{" "}
                <span className="font-bold text-foreground">
                  {order.orderCode}
                </span>{" "}
                • Ngày tạo:{" "}
                {new Date(order.createdAt).toLocaleString("vi-VN")}
              </p>
            </div>
          </div>

          <Badge
            variant="secondary"
            className="w-fit px-3 py-1 text-xs font-semibold"
          >
            {STATUS_LABELS[order.status] || order.status}
          </Badge>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-muted/50 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p>
            Đơn hàng đã được ghi nhận vào hệ thống ở trạng thái{" "}
            <strong className="text-foreground">
              {STATUS_LABELS[order.status] || order.status}
            </strong>
            . Phương thức thanh toán chỉ được lưu cùng đơn hàng; đơn hàng này
            chưa thực hiện thu tiền trực tuyến.
          </p>
        </div>
      </SpotlightCard>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Package className="size-5 text-primary" />
                <span>Sản phẩm đã đặt</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-border">
                {order.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-white p-1">
                      {item.productThumbnail ? (
                        <Image
                          src={item.productThumbnail}
                          alt={item.productName}
                          width={64}
                          height={64}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] text-muted-foreground">
                          No img
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <p className="line-clamp-2 text-sm font-semibold text-foreground">
                        {item.productName}
                      </p>
                      {item.sku && (
                        <p className="text-xs text-muted-foreground">
                          SKU: {item.sku}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Đơn giá: {formatVnd(item.unitPrice)} × {item.quantity}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-foreground">
                      {formatVnd(item.subtotal)}
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Thông tin nhận hàng</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <User className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">Người nhận:</span>
                <span className="font-medium text-foreground">
                  {order.receiverName}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">Số điện thoại:</span>
                <span className="font-medium text-foreground">
                  {order.receiverPhone}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="shrink-0 text-muted-foreground">Địa chỉ:</span>
                <span className="font-medium text-foreground">
                  {order.shippingAddress}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span className="shrink-0 text-muted-foreground">Ghi chú:</span>
                <span className="font-medium text-foreground">{order.note}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CreditCard className="size-4 shrink-0 text-muted-foreground" />
                <span className="text-muted-foreground">Phương thức:</span>
                <span className="font-medium text-foreground">
                  {order.paymentMethod.methodName}
                  {order.paymentMethod.description
                    ? ` (${order.paymentMethod.description})`
                    : ""}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="sticky top-24 border-border bg-card shadow-xs">
            <CardHeader>
              <CardTitle className="text-lg">Chi tiết thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Tiền hàng</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(order.totalAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Phí vận chuyển</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(order.shippingFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Giảm giá</span>
                  <span className="font-medium text-foreground">
                    {formatVnd(order.discountAmount)}
                  </span>
                </div>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-foreground">
                  Tổng đơn hàng
                </span>
                <span className="text-2xl font-bold text-red-500">
                  {formatVnd(order.finalAmount)}
                </span>
              </div>

              <Link href="/" className="block pt-2">
                <Button size="lg" className="w-full cursor-pointer gap-2">
                  <ShoppingBag className="size-4" />
                  <span>Tiếp tục mua sắm</span>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-12">
          <Spinner />
        </section>
      }
    >
      <OrderDetailContent />
    </Suspense>
  )
}
