"use client"
import { useRef } from "react"
import { Button } from "../ui/button"
import axios from "axios"
import useSWR, { mutate } from "swr"
import ProductsCard from "@/components/Card/ProductsCard"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import { SkeletonCard } from "../Loading/SkeletonCard"
import Link from "next/link"
import { Mega } from "@/types/categories.type"
import { MovingBorder } from "../velora/moving-border"
import { SparklesText } from "../velora/sparkles-text"
const API_URL = process.env.NEXT_PUBLIC_API_URL as string
const fetcher = (url: string) => axios.get(url).then((res) => res.data)
export default function LaptopsSections() {
  const { data, error, isLoading } = useSWR<Mega>(
    API_URL ? `${API_URL}/categories/1` : null,
    fetcher
  )

  // 3. Khai báo ref với kiểu HTMLDivElement cho container cuộn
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
    <div className="w-full bg-secondary py-4">
      {/* Khung chứa giới hạn chiều rộng */}
      <div className="mx-auto min-h-125 max-w-360">
        <div className="mb-4 transition-transform duration-500 ease-out hover:scale-105">
          <Image
            src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1786682445/unnamed_aq5cgm.webp"
            alt="Product Banner"
            loading="eager"
            width={1232}
            height={140}

            className="h-20 w-full rounded-lg object-fill sm:h-40"
          />
        </div>

        {/* Khung chứa ảnh nền */}
        <div className="group rounded-1xl relative h-auto w-full overflow-hidden border-1 bg-cover bg-center bg-no-repeat p-1 sm:px-4 sm:py-2">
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
          <div className="w-full border-b-2 border-ring">
            <div className="flex w-full items-center justify-between p-2">
              <Link href={`/products/1`}>
                <SparklesText className="cursor-pointer text-2xl font-extrabold text-[#FFC01D] hover:text-[#84D4C7] sm:text-4xl">
                  LAPTOP
                </SparklesText>
              </Link>

              <Link href={`/products/1`}>
                <MovingBorder className="flex cursor-pointer items-center text-red-500 hover:text-[#FFC01D]">
                  <p>Xem tất cả</p>
                  <ChevronRight size={20} />
                </MovingBorder>
              </Link>
            </div>
          </div>

          {/* Danh sách sản phẩm dạng Grid hỗ trợ cuộn ngang */}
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
                    price={item.price}
                    sale_price={item.sale_price}
                    discount_percent={item.discount_percent}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
