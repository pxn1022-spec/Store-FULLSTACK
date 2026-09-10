"use client"
import { useState, use } from "react"
import useSWR from "swr"
import axios from "axios"
import { ProductDetail } from "@/types/product-detail.type"
import Image from "next/image"
import { LoadingCard } from "@/components/Loading/LoadingCard"
import Link from "next/link"
import { TooltipBack } from "@/components/Loading/TooltipBack"
import { Button } from "@/components/ui/button"
import { PlusIcon, MinusIcon } from "lucide-react"
import { ButtonGroup } from "@/components/ui/button-group"

const API_URL = process.env.NEXT_PUBLIC_API_URL as string
const fetcher = (url: string) => axios.get(url).then((res) => res.data)
export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { data, error, isLoading } = useSWR<ProductDetail>(
    API_URL ? `${API_URL}/product-detail/${id}` : null,
    fetcher
  )
  const [quantity, setQuantity] = useState(1)

  // Tính giá khuyến mãi
  const finalPrice = (item: ProductDetail) => {
    const price = item.price || 0
    const discount = item.discount_percent || 0
    return discount > 0 ? price * (1 - discount / 100) : price
  }
  const lastPrice: number = data ? finalPrice(data) : 0
  return (
    <div className="min-h-screen w-full bg-[#f1f4f5] px-5 py-5">
      <div className="mx-auto max-w-360 space-y-4">
        {/* Nút quay lại */}
        <Link
          href="/"
          className="inline cursor-pointer font-semibold text-gray-600 transition hover:text-[#FF5252]"
        >
          <TooltipBack />
        </Link>

        {/* Khối chính: Ảnh + Thông tin cơ bản */}
        <div className="mt-3 grid grid-cols-1 gap-8 rounded-2xl bg-white p-6 shadow-sm md:grid-cols-2 md:p-8">
          {/* Cột 1: Hình ảnh */}
          <div className="group relative flex items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-4">
            {/* Hình ảnh sản phẩm */}
            {isLoading ? (
              <LoadingCard />
            ) : (
              <Image
                width={600}
                height={600}
                priority
                src={data?.product_images?.[0]?.image_url}
                alt={data?.product_name || "Ảnh sản phẩm"}
                className="max-h-100 w-full rounded-lg object-contain transition duration-300 group-hover:scale-105"
              />
            )}

            {/* Badge phần trăm giảm giá */}
            {data?.discount_percent && data.discount_percent > 0 && (
              <span className="absolute top-3 left-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white shadow-md">
                -{data.discount_percent}%
              </span>
            )}
          </div>
          {/* Cột 2: Thông tin mua hàng */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold tracking-wider text-gray-400 uppercase">
                <span>{data?.brands?.brand_name}</span>
                <span>•</span>
                <span>{data?.categories?.category_name}</span>
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#455A64] md:text-3xl">
                {data?.product_name}
              </h1>

              {/* Mã SKU & Tình trạng */}
              <div className="mt-2 flex gap-4 text-xs text-gray-500">
                <p>
                  Mã SP:{" "}
                  <span className="font-semibold text-gray-700">
                    {data?.sku || "N/A"}
                  </span>
                </p>
                <p>
                  Tình trạng:{" "}
                  <span className="font-semibold text-green-600">
                    {data?.quantity && data.quantity > 0
                      ? `Còn hàng (${data.quantity})`
                      : "Hết hàng"}
                  </span>
                </p>
              </div>

              {/* Khối Giá tiền */}
              <div className="mt-4 flex items-baseline gap-4 rounded-xl bg-gray-50 p-4">
                <span className="text-xl font-extrabold text-[#FF5252] sm:text-3xl">
                  {lastPrice.toLocaleString("vi-VN")} đ
                </span>
                {data?.discount_percent && data.discount_percent > 0 && (
                  <>
                    <span className="text-base text-gray-400 line-through">
                      {data?.price.toLocaleString("vi-VN")} đ
                    </span>
                  </>
                )}
              </div>

              {/* Mô tả ngắn */}
              {data?.short_description && (
                <p className="mt-4 text-sm leading-relaxed text-gray-600">
                  {data?.short_description}
                </p>
              )}

              {/* Chọn số lượng */}
              <div className="mt-6 flex items-center gap-4">
                <span className="text-xl font-semibold text-gray-700">
                  Số lượng:
                </span>

                <ButtonGroup>
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  >
                    <MinusIcon />
                  </Button>
                  <Button variant={"secondary"} size="lg">
                    {quantity}
                  </Button>

                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={() =>
                      setQuantity((prev) =>
                        Math.min(data?.quantity || 99, prev + 1)
                      )
                    }
                  >
                    <PlusIcon />
                  </Button>
                </ButtonGroup>
              </div>
            </div>

            {/* Các nút hành động */}
            <div className="mt-8 flex gap-4">
              <Button className="h-15 flex-1" variant={"custom"}>
                Thêm vào giỏ hàng
              </Button>
              <Button className="h-15 flex-1" variant={"custom"}>
                Mua ngay
              </Button>
            </div>
          </div>
        </div>

        {/* Khối Thông số kỹ thuật (Specifications) */}
        <div className="my-8 grid grid-cols-1 gap-6 lg:grid-cols-10">
          {/* Khối bên trái: Mô tả sản phẩm (Chiếm 70% / 7 cols) */}
          <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8 lg:col-span-7">
            <h3 className="mb-4 border-b border-gray-200 pb-2 text-xl font-bold text-[#455A64] uppercase">
              Mô tả sản phẩm
            </h3>

            {data?.description ? (
              <div
                className="prose max-w-none space-y-4 text-sm leading-relaxed text-gray-700 md:text-base"
                dangerouslySetInnerHTML={{ __html: data?.description }}
              />
            ) : (
              <p className="text-sm text-gray-500 italic">
                Đang cập nhật mô tả...
              </p>
            )}
          </div>

          {/* Khối bên phải: Thông số kỹ thuật (Chiếm 30% / 3 cols) */}
          {data?.product_specifications &&
            data.product_specifications.length > 0 && (
              <div className="h-fit rounded-2xl bg-white p-6 shadow-sm md:p-8 lg:col-span-3">
                <h3 className="mb-4 border-b border-gray-200 pb-2 text-xl font-bold text-[#455A64]">
                  THÔNG SỐ KỸ THUẬT
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left">
                    <tbody>
                      {data?.product_specifications.map((item, index) => (
                        <tr
                          key={item.id || index}
                          className={
                            index % 2 === 0 ? "bg-gray-50" : "bg-white"
                          }
                        >
                          <td className="w-1/2 border-b border-gray-100 px-3 py-3 text-xs font-semibold text-gray-600 uppercase">
                            {item.spec_name}
                          </td>
                          <td className="border-b border-gray-100 px-3 py-3 text-sm text-gray-800">
                            {item.spec_value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </div>
      </div>
    </div>
  )
}
