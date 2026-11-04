import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getProductDetail } from "@/lib/api/product-detail"
import ProductDetailClient from "./product-detail-client"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const product = await getProductDetail(id)

  if (!product) {
    return {
      title: "Không tìm thấy sản phẩm | PC Store",
      robots: { index: false, follow: false },
    }
  }

  const title = `${product.product_name} | PC Store`
  const description =
    product.short_description ||
    `Xem thông tin ${product.product_name} tại PC Store.`
  const image = product.product_images[0]?.image_url

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const product = await getProductDetail(id)

  if (!product) {
    notFound()
  }

  return <ProductDetailClient product={product} />
}
