"use client"
import { useState, useEffect } from "react"
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  TicketPercent,
} from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"

export default function BannerPlus() {
  const [imagesCurrent, setImagesCurrent] = useState(0)
  const [imagesCurrent2, setImagesCurrent2] = useState(0)

  const images = [
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764685/Back-to-School-2026-UpGen-3_nuifui.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764685/BACK-to-SCHOOL-2026-Sparkle-3_qgw4et.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764685/Back-to-School-2026-HyperWork-Arm-3_zqafoc.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764685/ASUS-bung-no-uu-dai-gaming-gear-3_eo6ltq.webp",
  ]

  const images2 = [
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764685/Back-To-School-2026-3_rmbiim.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764684/Back-to-School-2026-HyperWork-6_gfxc51.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785764686/BACK-to-SCHOOL-2026-Acer-6_ucqbzy.webp",
  ]

  const prevImages = () => {
    setImagesCurrent((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const nextImages = () => {
    setImagesCurrent((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  const prevImages2 = () => {
    setImagesCurrent2((prev) => (prev === 0 ? images2.length - 1 : prev - 1))
  }

  const nextImages2 = () => {
    setImagesCurrent2((prev) => (prev === images2.length - 1 ? 0 : prev + 1))
  }
  // ================= TỰ ĐỘNG CHUYỂN SLIDE =================

  useEffect(() => {
    const timer = setInterval(() => {
      nextImages()
    }, 3000)

    return () => clearInterval(timer) // Xóa bộ đếm khi unmount hoặc re-render
  }, [imagesCurrent])

  useEffect(() => {
    const timer = setInterval(() => {
      nextImages2()
    }, 3000)

    return () => clearInterval(timer)
  }, [imagesCurrent2])

  return (
    <>
      <div className="grid h-30 w-full grid-cols-2 items-center justify-center sm:hidden">
        <div className="flex flex-col items-center justify-center p-2">
          <LayoutGrid size={50} />
          <h1 className="mt-2 text-sm whitespace-nowrap">Danh mục sản phẩm</h1>
        </div>

        <div className="flex flex-col items-center justify-center p-2">
          <TicketPercent size={50} />
          <span className="mt-2 text-sm whitespace-nowrap">
            Chương Trình Khuyến Mãi
          </span>
        </div>
      </div>
      <div className="mt-4 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
        {/* ================= SLIDER 1 ================= */}
        <div className="group relative w-full overflow-hidden">
          {/* Khối chứa ảnh */}
          <div className="relative w-full">
            {images.map((image, index) => (
              <Image
                key={index}
                width={1200}
                height={400}
                src={image}
                loading="eager"
                alt=""
                className={`h-auto w-full transition-opacity duration-700 ${
                  index === 0 ? "relative" : "absolute inset-0"
                } ${imagesCurrent === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
              />
            ))}
          </div>

          {/* Nút trái */}
          <Button
            onClick={prevImages}
            variant={"banner"}
            className="absolute top-1/2 left-0 z-20 h-8 w-8 -translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:translate-x-2 group-hover:opacity-100"
          >
            <ChevronLeft className="size-5 -translate-x-px" />
          </Button>

          {/* Nút phải */}
          <Button
            onClick={nextImages}
            variant={"banner"}
            className="absolute top-1/2 right-0 z-20 h-8 w-8 translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-2 group-hover:opacity-100"
          >
            <ChevronRight className="size-5 translate-x-px" />
          </Button>

          {/* Chấm tròn */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center gap-2 p-1">
            {images.map((_, index) => (
              <button
                key={index}

                onClick={() => setImagesCurrent(index)}
                className={`h-3 w-3 cursor-pointer rounded-full transition ${
                  imagesCurrent === index ? "bg-red-500" : "bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>

        {/* ================= SLIDER 2 ================= */}
        <div className="group relative w-full overflow-hidden">
          {/* Khối chứa ảnh */}
          <div className="relative w-full">
            {images2.map((image, index) => (
              <Image
                key={index}
                width={1200}
                height={400}
                src={image}
                loading="eager"
                alt=""
                className={`h-auto w-full transition-opacity duration-700 ${
                  index === 0 ? "relative" : "absolute inset-0"
                } ${imagesCurrent2 === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
              />
            ))}
          </div>

          {/* Nút trái */}
          <Button
            onClick={prevImages}
            variant={"banner"}
            className="absolute top-1/2 left-0 z-20 h-8 w-8 -translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:translate-x-2 group-hover:opacity-100"
          >
            <ChevronLeft className="size-5 -translate-x-px" />
          </Button>

          {/* Nút phải */}
          <Button
            onClick={nextImages}
            variant={"banner"}
            className="absolute top-1/2 right-0 z-20 h-8 w-8 translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-2 group-hover:opacity-100"
          >
            <ChevronRight className="size-5 translate-x-px" />
          </Button>

          {/* Chấm tròn */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center gap-2 p-1">
            {images2.map((_, index) => (
              <button
                key={index}

                onClick={() => setImagesCurrent2(index)}
                className={`h-3 w-3 cursor-pointer rounded-full transition ${
                  imagesCurrent2 === index ? "bg-red-500" : "bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
