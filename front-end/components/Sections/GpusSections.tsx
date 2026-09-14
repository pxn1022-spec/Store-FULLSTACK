"use client"
import { useRef } from "react"
import axios from "axios"
import ProductsCard from "@/components/Card/ProductsCard"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import useSWR from "swr"
import { Button } from "@/components/ui/button"
// import { Categories } from "@/types/categories.type"
import { SkeletonCard } from "../Loading/SkeletonCard"
import { Mega } from "@/types/categories.type"
const API_URL = process.env.NEXT_PUBLIC_API_URL as string
const fetcher = (url: string) => axios.get(url).then((res) => res.data)
export default function GpuSections() {
  const { data, error, isLoading } = useSWR<Mega[]>(
    API_URL ? `${API_URL}/categories/3` : null,
    fetcher
  )

  const cpus = data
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
    <div className="group relative h-auto w-full overflow-hidden rounded-2xl bg-cover bg-center bg-no-repeat p-1 sm:px-4">
      {/* Nút trái */}
      <Button
        onClick={() => scroll("left")}
        variant={"buttonCircle"}
        className="absolute top-1/2 left-0 z-20 h-12 w-12 -translate-x-6 -translate-y-1/2 cursor-pointer rounded-full opacity-0 shadow transition-all duration-500 ease-in-out group-hover:translate-x-4 group-hover:opacity-100"
      >
        <ChevronLeft color="white" />
      </Button>

      {/* Nút phải */}
      <Button
        onClick={() => scroll("right")}
        type="button"
        variant={"buttonCircle"}
        className="absolute top-1/2 right-0 z-20 h-12 w-12 translate-x-6 -translate-y-1/2 cursor-pointer rounded-full opacity-0 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-4 group-hover:opacity-100"
      >
        <ChevronRight color="white" />
      </Button>

      {/* Danh sách sản phẩm Gpu*/}
      <div
        ref={sliderRef}
        className="mt-2 grid auto-cols-[calc((100%-2*1rem)/2)] grid-flow-col gap-4 overflow-x-auto scroll-smooth px-1 py-2 lg:auto-cols-[calc((100%-4*1rem)/5)]"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {isLoading ? (
          <SkeletonCard />
        ) : (
          cpus?.map((item) => (
            <div key={item.id} className="w-full">
              <ProductsCard
                id={item.id}
                image_url={item.product_images?.[0].image_url}

                product_name={item.product_name}
                // brand_name={item.brands.brand_name}
                price={
                  item.discount_percent > 0
                    ? Math.ceil(
                        (item.price * (1 - item.discount_percent / 100)) / 1000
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
  )
}
