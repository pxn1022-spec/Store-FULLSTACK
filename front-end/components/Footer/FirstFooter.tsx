"use client"

import { DotLottieReact } from "@lottiefiles/dotlottie-react"
import { useEffect, useRef, useState } from "react"

interface FeatureCardProps {
  title: string
  iconSrc: string
}

function FeatureCard({ title, iconSrc }: FeatureCardProps) {
  // Ref lưu instance DotLottie
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dotLottieRef = useRef<any>(null)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const dotLottieRefCallback = (dotLottie: any) => {
    dotLottieRef.current = dotLottie
  }

  const handleMouseEnter = () => {
    if (dotLottieRef.current) {
      dotLottieRef.current.setFrame(0)
      dotLottieRef.current.play()
    }
  }

  return (
    <div
      onMouseEnter={handleMouseEnter}
      className="flex h-16 w-[80vw] shrink-0 cursor-pointer snap-center flex-col items-center justify-center rounded-full bg-white px-6 text-center shadow-sm transition-shadow duration-200 hover:shadow-md sm:w-80 md:h-40 md:w-full md:rounded-4xl md:p-2 md:pb-5"
    >
      <DotLottieReact
        src={iconSrc}
        dotLottieRefCallback={dotLottieRefCallback}
        autoplay={false}
        loop={false}
        className="hidden h-36 w-36 md:block"
      />

      <h3 className="text-sm font-bold tracking-wide whitespace-nowrap text-red-500 uppercase md:-mt-3 md:text-base md:whitespace-normal">
        {title}
      </h3>
    </div>
  )
}

export default function FirstFooter() {
  const items = [
    {
      title: "GIAO HÀNG TOÀN QUỐC",
      iconSrc:
        "https://lottie.host/11a51b88-6b83-4269-84a3-2756a42d89e8/xoFNANUkxW.lottie",
    },
    {
      title: "TƯ VẤN CHUYÊN SÂU",
      iconSrc:
        "https://lottie.host/f87800df-42c1-49eb-bf76-6087b1874097/xixLK8NzGo.lottie",
    },
    {
      title: "BẢO HÀNH SIÊU TỐC",
      iconSrc:
        "https://lottie.host/d0f54122-b078-40ae-ade2-9f974914f06f/5UKuTlJEcb.lottie",
    },
    {
      title: "THANH TOÁN LINH HOẠT",
      iconSrc:
        "https://lottie.host/2283d5c1-287e-4122-b9d0-0806e83b018c/RKerBVmU9s.lottie",
    },
    {
      title: "CAM KẾT CHÍNH HÃNG",
      iconSrc:
        "https://lottie.host/45e4cabd-e669-47cc-bfc4-5f1d085e8598/YJ9REuPu4c.lottie",
    },
    {
      title: "CAM KẾT GIÁ TỐT NHẤT",
      iconSrc:
        "https://lottie.host/7b7f5187-4cd9-4b49-a83e-9ac0aeb41457/RSviBudXBT.lottie",
    },
  ]

  const [activeIndex, setActiveIndex] = useState<number>(0)

  // Ref của container chứa các card
  const scrollRef = useRef<HTMLDivElement | null>(null)

  // Tự động cuộn slide trên Mobile
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => {
        const nextIndex = (prevIndex + 1) % items.length

        if (scrollRef.current && window.innerWidth < 768) {
          const cardWidth =
            (scrollRef.current.children[0] as HTMLElement)?.clientWidth || 0

          const gap = 12

          scrollRef.current.scrollTo({
            left: nextIndex * (cardWidth + gap),
            behavior: "smooth",
          })
        }

        return nextIndex
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [items.length])

  // Cập nhật dot active khi người dùng vuốt
  const handleScroll = () => {
    if (scrollRef.current && window.innerWidth < 768) {
      const cardWidth =
        (scrollRef.current.children[0] as HTMLElement)?.clientWidth || 0

      const gap = 12

      const scrollPosition = scrollRef.current.scrollLeft

      const index = Math.round(scrollPosition / (cardWidth + gap))

      setActiveIndex(index)
    }
  }

  return (
    <div className="mx-auto max-w-360">
      {/* Header */}
      <div className="flex flex-col items-center justify-center gap-4 pb-8 text-center sm:gap-8 lg:flex-row">
        <span className="text-2xl font-extrabold text-gray-500 sm:text-4xl">
          Vì sao nên chọn chúng tôi?
        </span>

        <div className="flex w-full justify-center sm:w-auto">
          <a
            href="#"
            className="inline-block rounded-full border bg-red-500 px-6 py-3 text-lg font-bold whitespace-nowrap text-white transition duration-300 hover:shadow-2xl sm:text-2xl"
          >
            Hotline: 1900 1234
          </a>
        </div>
      </div>

      {/* Danh sách card */}
      <div className="mx-auto max-w-360">
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex snap-x snap-mandatory scrollbar-none gap-6 overflow-x-auto px-4 py-2 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible"
        >
          {items.map((item, index) => (
            <FeatureCard
              key={index}
              iconSrc={item.iconSrc}
              title={item.title}
            />
          ))}
        </div>

        {/* Dots - chỉ hiện trên Mobile */}
        <div className="mt-3 flex cursor-pointer items-center justify-center gap-2 md:hidden">
          {items.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setActiveIndex(index)

                if (scrollRef.current) {
                  const cardWidth =
                    (scrollRef.current.children[0] as HTMLElement)
                      ?.clientWidth || 0

                  const gap = 12

                  scrollRef.current.scrollTo({
                    left: index * (cardWidth + gap),
                    behavior: "smooth",
                  })
                }
              }}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                activeIndex === index ? "w-6 bg-red-500" : "w-2.5 bg-gray-300"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
