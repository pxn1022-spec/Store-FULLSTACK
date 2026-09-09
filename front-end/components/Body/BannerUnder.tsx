"use client"
import Image from "next/image"

export default function BannerUnder() {
  return (
    <div className="mt-1 grid hidden w-full grid-cols-2 gap-2 md:grid md:grid-cols-4">
      <Image
        className="h-auto w-full rounded object-cover"
        src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-7_hdo3me.png"
        alt="màn hình"
        width={1200}
        height={400}
        loading="eager"
      />
      <Image
        className="h-auto w-full rounded object-cover"
        src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-5_jfdttq.png"
        alt="ghế gaming"
        width={1200}
        height={400}
        loading="eager"
      />
      <Image
        className="h-auto w-full rounded object-cover"
        src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552524/Homepage-07-2026-4_o5c8x3.png"
        alt="gaming gear"
        width={1200}
        height={400}
        loading="eager"
      />
      <Image
        className="h-auto w-full rounded object-cover"
        src="https://res.cloudinary.com/lkzhlhbo/image/upload/v1785552525/Homepage-07-2026-3_yskud3.png"
        alt="game console"
        width={1200}
        height={400}
        loading="eager"
      />
    </div>
  )
}
