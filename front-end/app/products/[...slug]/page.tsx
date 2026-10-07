"use client"

import { use, useState } from "react"

import axios from "axios"
import useSWR from "swr"

import ProductsCard from "@/components/Card/ProductsCard"
import { Mega, Products } from "@/types/categories.type"
import { useRouter } from "next/navigation"
import ProductsPagination from "@/components/ui/products-pagination"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const itemsSelect = [
  { label: "Mặc định", value: "default" },
  { label: "Cũ nhất", value: "oldest" },
  { label: "Mới nhất", value: "newest" },
  { label: "Theo giá: thấp nhất", value: "price_asc" },
  { label: "Theo giá: cao nhất", value: "price_desc" },
]
const API_URL = process.env.NEXT_PUBLIC_API_URL as string

const fetcher = (url: string) => axios.get(url).then((res) => res.data)

export default function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{
    page?: string
  }>
}) {
  const { slug } = use(params)
  const { page } = use(searchParams)
  const router = useRouter()

  const id = slug[0]
  const series = slug[1]

  const [sort, setSort] = useState("default")
  const currentPage = page ? parseInt(page) : 1
  const itemsPerPage = 12

  // =========================

  // SORT QUERY
  // =========================

  const sortQuery = sort === "default" ? "" : `&sort=${sort}`

  // =========================
  // CATEGORY API
  // =========================

  const { data: listData, isLoading: listLoading } = useSWR<Mega>(
    API_URL && id && !series
      ? `${API_URL}/categories/${id}?page=${currentPage}&limit=${itemsPerPage}${sortQuery}`
      : null,
    fetcher
  )

  // =========================
  // SERIES API
  // =========================

  const { data: detailData, isLoading: detailLoading } = useSWR<Mega>(
    API_URL && id && series
      ? `${API_URL}/categories/${id}/${series}?page=${currentPage}&limit=${itemsPerPage}${sortQuery}`
      : null,
    fetcher
  )

  // =========================
  // DATA
  // =========================

  const data = series ? detailData : listData

  const isLoading = series ? detailLoading : listLoading

  const productsList = data?.products || []

  const totalPages = data?.pagination?.totalPages || 0

  // =========================
  // CHANGE SORT
  // =========================

  const handleSortChange = (value: string) => {
    setSort(value)

    router.push(`/products/${slug.join("/")}?page=1`)
  }

  // =========================
  // LOADING
  // =========================

  if (isLoading) {
    return (
      <div className="mx-auto w-full bg-[#f1f4f5] px-5 py-10">
        <div className="mx-auto max-w-360">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-80 animate-pulse rounded-lg bg-gray-200"
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full bg-[#f1f4f5] px-5 py-10">
      <div className="mx-auto max-w-360">
        {/* =========================
            HEADER
        ========================= */}

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-[#455A64] sm:text-4xl">
            Sản phẩm
          </h2>

          {/* SORT */}

          <Select items={itemsSelect} defaultValue="default">
            <SelectTrigger className="w-full max-w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {itemsSelect.map((item) => (
                  <SelectItem
                    key={item.value}
                    value={item.value}
                    onClick={() => handleSortChange(item.value)}
                  >
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* =========================
            PRODUCTS
        ========================= */}

        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {productsList.map((item: Products) => {
            return (
              <ProductsCard
                key={item.id}
                id={item.id}
                image_url={item.product_images?.[0]?.image_url}
                product_name={item.product_name}
                price={item.price}
                sale_price={item.sale_price}
                discount_percent={item.discount_percent}
              />
            )
          })}
        </div>

        {/* =========================
            PAGINATION
        ========================= */}
        <div className="mt-8">
          {/* render data.items ở đây */}
          <ProductsPagination
            totalItems={totalPages}
            currentPage={currentPage}
            totalPages={totalPages}
          />
        </div>
      </div>
    </div>
  )
}
