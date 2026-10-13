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
import { SkeletonProductCard } from "@/components/Loading/SkeletonCard"
import { SparklesText } from "@/components/velora/sparkles-text"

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

  // Tạo query string
  const query = new URLSearchParams({
    page: String(currentPage),
    limit: String(itemsPerPage),
  })

  if (sort !== "default") {
    query.set("sort", sort)
  }

  // Tự xác định API theo URL
  const endpoint = series ? `/categories/${id}/${series}` : `/categories/${id}`

  const apiUrl =
    API_URL && id ? `${API_URL}${endpoint}?${query.toString()}` : null

  // Chỉ cần một useSWR
  const { data, isLoading, error } = useSWR<Mega>(apiUrl, fetcher)

  const productsList = data?.products || []

  const totalPages = data?.pagination?.totalPages || 0

  // =========================
  // CHANGE SORT
  // =========================

  const handleSortChange = (value: string) => {
    setSort(value)
  }

  return (
    <div className="mx-auto w-full bg-secondary px-5 py-10">
      <div className="mx-auto max-w-360">
        {/* =========================
            HEADER
        ========================= */}

        <div className="mb-6 flex items-center justify-between">
          <SparklesText className="cursor-pointer text-2xl font-extrabold text-[#FFC01D] hover:text-[#84D4C7] sm:text-4xl">
            Sản phẩm
          </SparklesText>

          {/* SORT */}

          <Select items={itemsSelect} value={sort} defaultValue="default">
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

        {isLoading ? (
          <div className="grid h-auto grid-cols-2 gap-6 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <SkeletonProductCard key={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {productsList.map((item: Products) => (
              <ProductsCard
                key={item.id}
                id={item.id}
                image_url={item.product_images?.[0]?.image_url}
                product_name={item.product_name}
                price={item.price}
                sale_price={item.sale_price}
                discount_percent={item.discount_percent}
              />
            ))}
          </div>
        )}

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
