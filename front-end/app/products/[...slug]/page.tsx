"use client"

import { use, useState } from "react"
import ProductsCard from "@/components/Card/ProductsCard"
import axios from "axios"
import useSWR from "swr"
import { SkeletonCard } from "@/components/Loading/SkeletonCard"
import { Mega } from "@/types/categories.type"

const API_URL = process.env.NEXT_PUBLIC_API_URL as string
const fetcher = (url: string) => axios.get(url).then((res) => res.data)

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string[] }>
}) {
  const { slug } = use(params)
  const id = slug[0]
  const series = slug[1]
  // Hook 1: Dùng khi CÓ series
  const { data: detailData } = useSWR<Mega[]>(
    API_URL && id && series ? `${API_URL}/categories/${id}/${series}` : null,
    fetcher
  )

  // Hook 2: Dùng khi KHÔNG CÓ series
  const { data: listData } = useSWR<Mega[]>(
    API_URL && id && !series ? `${API_URL}/categories/${id}` : null,
    fetcher
  )

  // Lấy dữ liệu tương ứng
  const data = series ? detailData : listData
  console.log(data)

  const [sort, setSort] = useState("default")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 12

  const productsList = data || []

  // Hàm tính giá sau khi giảm để phục vụ việc sắp xếp
  const getFinalPrice = (item: Mega) => {
    const price = item.price || 0
    const discount = item.discount_percent || 0
    return discount > 0 ? price * (1 - discount / 100) : price
  }

  // Sắp xếp sản phẩm chuẩn xác theo từng option
  const sortedProducts = [...productsList].sort((a, b) => {
    if (sort === "price_asc") return getFinalPrice(a) - getFinalPrice(b)
    if (sort === "price_desc") return getFinalPrice(b) - getFinalPrice(a)
    if (sort === "oldest") return a.id - b.id
    return 0 // "default"
  })

  // Phân trang
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage)
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentProducts = sortedProducts.slice(
    indexOfFirstItem,
    indexOfLastItem
  )

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  // if (isLoading) {
  //   return (
  //     <div className="mx-auto grid max-w-360 grid-cols-2 gap-6 p-10 lg:grid-cols-4">
  //       {Array.from({ length: 8 }).map((_, i) => (
  //         <SkeletonCard key={i} />
  //       ))}
  //     </div>
  //   )
  // }

  // if (error) {
  //   return (
  //     <div className="py-20 text-center font-semibold text-red-500">
  //       Không tìm thấy danh mục sản phẩm này!
  //     </div>
  //   )
  // }

  return (
    <div className="mx-auto w-full bg-[#f1f4f5] px-5 py-10">
      <div className="mx-auto max-w-360">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#455A64] sm:text-4xl">
            Sản phẩm
          </h2>

          {/* Sắp xếp */}
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value)
              setCurrentPage(1) // Reset về trang 1 khi đổi cách sắp xếp
            }}
            className="h-12 w-48 cursor-pointer rounded-lg border border-gray-300 bg-white px-4 text-base text-gray-800 outline-none focus:border-[#FF5252]"
          >
            <option value="default">Mặc định</option>
            <option value="oldest">Cũ nhất</option>
            <option value="price_asc">Theo giá: thấp nhất</option>
            <option value="price_desc">Theo giá: cao nhất</option>
          </select>
        </div>

        {/* Danh sách sản phẩm */}
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {currentProducts.map((item: Mega) => {
            const finalPrice =
              item.discount_percent > 0
                ? Math.ceil(
                    (item.price * (1 - item.discount_percent / 100)) / 1000
                  ) * 1000
                : item.price

            return (
              <ProductsCard
                key={item.id}
                id={item.id}
                image_url={item.product_images?.[0]?.image_url}
                product_name={item.product_name}
                price={finalPrice}
                old_price={item.discount_percent > 0 ? item.price : null}
                discount_percent={item.discount_percent}
              />
            )
          })}
        </div>

        {/* Thanh chuyển trang */}
        {totalPages > 1 && (
          <div className="mt-10 flex items-center justify-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => handlePageChange(currentPage - 1)}
              className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-[#FF5252] hover:text-white disabled:opacity-40"
            >
              Trở lại
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`h-10 w-10 cursor-pointer rounded-lg font-bold transition ${
                    currentPage === page
                      ? "bg-[#FF5252] text-white shadow-md"
                      : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              disabled={currentPage === totalPages}
              onClick={() => handlePageChange(currentPage + 1)}
              className="cursor-pointer rounded-lg border border-gray-300 bg-white px-4 py-2 font-semibold text-gray-700 transition hover:bg-[#FF5252] hover:text-white disabled:opacity-40"
            >
              Tiếp
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
