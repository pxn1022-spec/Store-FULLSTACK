import { apiClient } from "@/lib/http/api-client"
import type {
  CreateOrderPayload,
  OrderDetail,
  OrderSource,
  OrderSummary,
  PaymentMethod,
  UserProfile,
} from "@/types/order.type"

export async function getUserProfileApi(): Promise<UserProfile> {
  const { data } = await apiClient.get<UserProfile>("/user/me")
  return data
}

export async function getPaymentMethodsApi(): Promise<PaymentMethod[]> {
  const { data } = await apiClient.get<PaymentMethod[]>("/payment-methods")
  return data
}

export async function previewOrderApi(payload: {
  source: OrderSource
  productIds?: number[]
  productId?: number
  quantity?: number
}): Promise<OrderSummary> {
  const { data } = await apiClient.post<OrderSummary>(
    "/orders/preview",
    payload
  )
  return data
}

export async function createOrderApi(
  payload: CreateOrderPayload,
  idempotencyKey: string
): Promise<OrderDetail> {
  const { data } = await apiClient.post<OrderDetail>("/orders", payload, {
    headers: {
      "Idempotency-Key": idempotencyKey,
    },
  })
  return data
}

export async function getOrderByCodeApi(
  orderCode: string
): Promise<OrderDetail> {
  const { data } = await apiClient.get<OrderDetail>(
    `/orders/${encodeURIComponent(orderCode)}`
  )
  return data
}
