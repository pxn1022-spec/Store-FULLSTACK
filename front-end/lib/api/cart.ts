import { apiClient } from "./api-client"
import type { CartResponse } from "@/types/order.type"

export async function getCartApi(): Promise<CartResponse> {
  const { data } = await apiClient.get<CartResponse>("/cart")
  return data
}

export async function addCartItemApi(
  productId: number,
  quantity: number
): Promise<CartResponse> {
  const { data } = await apiClient.post<CartResponse>("/cart/items", {
    productId,
    quantity,
  })
  return data
}

export async function updateCartItemApi(
  productId: number,
  quantity: number
): Promise<CartResponse> {
  const { data } = await apiClient.patch<CartResponse>(
    `/cart/items/${productId}`,
    { quantity }
  )
  return data
}

export async function removeCartItemApi(
  productId: number
): Promise<CartResponse> {
  const { data } = await apiClient.delete<CartResponse>(
    `/cart/items/${productId}`
  )
  return data
}
