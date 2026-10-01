"use client"
import { useRef } from "react"
import axios from "axios"
import ProductsCard from "@/components/Card/ProductsCard"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
import Link from "next/link"
// import { Categories } from "@/types/categories.type"
import { SkeletonCard } from "../Loading/SkeletonCard"
import GpuSections from "./GpusSections"
import { Mega } from "@/types/categories.type"
const API_URL = process.env.NEXT_PUBLIC_API_URL as string
const fetcher = (url: string) => axios.get(url).then((res) => res.data)
export default function LinhkienSections() {
  const { data, error, isLoading } = useSWR<Mega>(
    API_URL ? `${API_URL}/categories/2` : null,
    fetcher
  )

  // ======================
  const sliderRef = useRef<HTMLDivElement | null>(null)
  const scroll = (direction: "left" | "right") => {
    if (sliderRef.current) {
      const containerWidth = sliderRef.current.clientWidth

      sliderRef.current.scrollBy({
        left: direction === "left" ? -containerWidth : containerWidth,
        behavior: "smooth",
      })
    }
  }

  return (
    <div className="w-full bg-gray-200">
      {/* Khung chứa giới hạn chiều rộng */}
      <div className="mx-auto min-h-125 max-w-360">
        <div className="mb-4 transition-transform duration-500 ease-out hover:scale-105">
          <Image
            src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1786699560/maytinhdalat_linh-kien-may-tinh-2_aa2ao5.jpg"
            alt="Product"
            loading="eager"
            width={1290}
            height={400}
            className="h-30 w-full rounded-lg object-fill sm:h-60"
          />
        </div>

        {/* Khung chứa ảnh nền */}
        <div className="group relative h-auto w-full overflow-hidden rounded-2xl bg-cover bg-center bg-no-repeat p-1 sm:px-4 sm:py-2">
          {/* Nút trái */}
          <Button
            onClick={() => scroll("left")}
            variant={"banner"}
            className="absolute top-1/2 left-0 z-20 h-12 w-12 -translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:translate-x-4 group-hover:opacity-100"
          >
            <ChevronLeft className="size-5 -translate-x-px" />
          </Button>

          {/* Nút phải */}
          <Button
            onClick={() => scroll("right")}
            variant={"banner"}
            className="absolute top-1/2 right-0 z-20 h-12 w-12 translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-4 group-hover:opacity-100"
          >
            <ChevronRight className="size-5 translate-x-px" />
          </Button>

          {/* Tiêu đề */}
          <div className="w-full">
            {/* Tiêu đề + Xem tất cả */}
            <div className="flex w-full items-center justify-between">
              <a
                href="#"
                className="p-2 text-2xl font-extrabold text-[#FFC01D] hover:text-[#84D4C7] sm:text-4xl"
              >
                Linh Kiện Máy Tính
              </a>
            </div>

            {/* Đường gạch */}
            <div className="mt-2 h-px w-full bg-white"></div>
          </div>

          {/* Danh sách sản phẩm Cpu*/}
          <div
            ref={sliderRef}
            className="mt-2 grid auto-cols-[calc((100%-2*1rem)/2)] grid-flow-col gap-4 overflow-x-auto scroll-smooth px-1 py-2 lg:auto-cols-[calc((100%-4*1rem)/5)]"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {isLoading ? (
              <SkeletonCard />
            ) : (
              data?.products.map((item) => (
                <div key={item.id} className="w-full">
                  <ProductsCard
                    id={item.id}
                    image_url={item.product_images?.[0].image_url}

                    product_name={item.product_name}
                    // brand_name={item.brands.brand_name}
                    price={
                      item.discount_percent > 0
                        ? Math.ceil(
                            (item.price * (1 - item.discount_percent / 100)) /
                              1000
                          ) * 1000
                        : item.price
                    }
                    old_price={item.discount_percent > 0 ? item.price : null}
                    discount_percent={item.discount_percent}
                  />
                </div>
              ))
            )}
          </div>
        </div>
        <GpuSections />
      </div>
    </div>
  )
}
