import { apiClient } from "@/lib/http/api-client"
import type { CartResponse, MergeCartItemPayload } from "@/types/cart.type"
// lấy giỏ hàng
export const getCartApi = async (): Promise<CartResponse> => {
  const response = await apiClient.get<CartResponse>("/cart")
  return response.data
}
// thêm sản phẩm
export const addCartItemApi = async (
  productId: number,
  quantity: number
): Promise<CartResponse> => {
  const response = await apiClient.post<CartResponse>("/cart/items", {
    productId,
    quantity,
  })
  return response.data
}
//sửa số lượng
export const updateCartItemApi = async (
  productId: number,
  quantity: number
): Promise<CartResponse> => {
  const response = await apiClient.patch<CartResponse>(
    `/cart/items/${productId}`,
    { quantity }
  )
  return response.data
}
//xóa sản phẩm
export const removeCartItemApi = async (
  productId: number
): Promise<CartResponse> => {
  const response = await apiClient.delete<CartResponse>(
    `/cart/items/${productId}`
  )
  return response.data
}

export const removeCartItemsApi = async (
  productIds: number[]
): Promise<CartResponse> => {
  const response = await apiClient.post<CartResponse>(
    "/cart/items/bulk-delete",
    { productIds }
  )
  return response.data
}
//xóa toàn bộ giỏ hàng
export const clearCartApi = async (): Promise<CartResponse> => {
  const response = await apiClient.delete<CartResponse>("/cart")
  return response.data
}
//gộp giỏ hàng sau đăng nhập
export const mergeCartApi = async (
  items: MergeCartItemPayload[]
): Promise<CartResponse> => {
  const response = await apiClient.post<CartResponse>("/cart/merge", {
    items,
  })
  return response.data
}
