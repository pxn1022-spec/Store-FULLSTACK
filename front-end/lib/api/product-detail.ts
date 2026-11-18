import type { ProductDetail } from "@/types/product-detail.type"
import { getApiUrl } from "@/lib/http/api-url"

const API_URL = getApiUrl()

export async function getProductDetail(id: string): Promise<ProductDetail> {
  const response = await fetch(`${API_URL}/product-detail/${id}`, {
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Không thể tải sản phẩm (HTTP ${response.status})`)
  }

  return response.json()
}
