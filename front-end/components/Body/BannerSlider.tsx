"use client"
import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
export default function BannerSlider() {
  const images = [
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552525/Khuyen-mai-laptop-07-2026-1_ofcdfp.webp",
    "https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552525/Khuyen-mai-PC-07-2026-4_fm6osp.webp",
  ]

  const [current, setCurrent] = useState(0)

  const prevSlide = () => {
    setCurrent((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const nextSlide = () => {
    setCurrent((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }
  useEffect(() => {
    const timer = setInterval(() => {
      nextSlide()
    }, 4000)

    return () => clearInterval(timer) // Xóa bộ đếm khi unmount hoặc re-render
  }, [current])

  return (
    <>
      <div className="group relative h-fit w-full flex-[2] overflow-hidden">
        {/* Ảnh */}
        <div className="relative w-full">
          {images.map((image, index) => (
            <Image
              key={index}
              src={image}
              loading="eager"
              width={1200}
              height={950}
              alt=""
              className={`h-auto w-full transition-opacity duration-700 ${
                index === 0 ? "relative" : "absolute inset-0"
              } ${current === index ? "z-10 opacity-100" : "z-0 opacity-0"}`}
            />
          ))}
        </div>

        <Button
          onClick={prevSlide}
          variant={"banner"}

          className="absolute top-1/2 left-0 z-20 h-11 w-11 -translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:translate-x-4 group-hover:opacity-100"
        >
          <ChevronLeft className="size-5 -translate-x-px" />
        </Button>

        {/* Nút phải */}
        <Button
          onClick={nextSlide}
          variant={"banner"}
          className="absolute top-1/2 right-0 z-20 h-11 w-11 translate-x-6 -translate-y-1/2 cursor-pointer opacity-0 shadow transition-all duration-500 ease-in-out group-hover:-translate-x-2 group-hover:opacity-100"
        >
          <ChevronRight className="size-5 translate-x-px" />
        </Button>

        {/* Chấm tròn */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center justify-center gap-2 p-1">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrent(index)}
              className={`h-3 w-3 cursor-pointer rounded-full transition ${
                current === index ? "bg-red-500" : "bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
      {/* sub ảnh */}
      <div className="hidden flex-1 flex-col justify-start gap-1 md:flex lg:justify-between">
        <Image
          src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-1_bmjdaa.png"
          alt=""
          width={600}
          height={305}
          className="object-cover"
          loading="eager"
        />
        <Image
          src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-6_xh5m2b.png"
          alt=""
          width={600}
          height={305}
          className="object-cover"
          loading="eager"
        />
        <Image
          src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-2_xg8uof.png"
          alt=""
          width={600}
          height={305}
          className="object-cover"
          loading="eager"
        />
      </div>
    </>
  )
}
