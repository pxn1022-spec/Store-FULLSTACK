import type { ProductDetail } from "@/types/product-detail.type"

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/$/, "")

export async function getProductDetail(id: string): Promise<ProductDetail> {
  const response = await fetch(`${API_URL}/product-detail/${id}`, {
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Không thể tải sản phẩm (HTTP ${response.status})`)
  }

  return response.json()
}
