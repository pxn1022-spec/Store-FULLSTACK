import Image from "next/image"
export default function BannerKM() {
  return (
    <>
      <div className="mx-auto w-full bg-background">
        <Image
          src="https://nvs.tn-cdn.net/2026/06/Khuyen-mai-PC-07-2026-5.webp"
          alt="Banner KM"
          width={2000}
          height={97}
          loading="eager" // để hình ảnh được tải ngay lập tức khi trang được tải
          className="mx-auto hidden w-360 sm:block"
        />
      </div>
    </>
  )
}
