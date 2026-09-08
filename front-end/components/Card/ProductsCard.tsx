// import { useNavigate } from "react-router-dom";
import { LaptopSub } from "@/types/laptop.type"
import Image from "next/image"
import { Button } from "@/components/ui/button"
export default function ProductsCard({
  product_name,
  product_images,
  price,
  discount_percent,
  old_price,
}: LaptopSub) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-gray-100 bg-white p-3 shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Khung chứa ảnh & badge giảm giá */}
      <div className="relative mb-4 aspect-square h-60 w-140 w-full cursor-pointer overflow-hidden rounded-xl bg-white">
        {/* Badge giảm giá (chỉ hiện khi có discount) */}

        {discount_percent > 0 && (
          <div className="absolute top-1 left-1 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#FF4D4F] p-5 text-[11px] font-bold text-white shadow-sm">
            -{discount_percent}%
          </div>
        )}

        {/* Ảnh sản phẩm */}
        <Image
          src={product_images[0].image_url}
          alt={product_name}
          fill
          className="h-full w-full bg-white object-contain object-center"
        />
      </div>

      {/* Nội dung thông tin sản phẩm */}
      <div className="flex min-h-40 flex-col justify-between px-1 text-center">
        {/* Tên sản phẩm */}
        <h3 className="mb-1 line-clamp-2 min-h-[48px] cursor-pointer text-[10px] leading-snug font-bold text-gray-900 sm:mb-2 sm:text-base">
          {product_name}
        </h3>

        {/* Giá sản phẩm */}
        <div className="mb-4 flex min-h-[28px] flex-wrap items-center justify-center gap-2">
          {/* Giá gốc - luôn chiếm chỗ, nhưng ẩn nếu không có discount */}
          <span
            className={`text-sm line-through decoration-1 ${
              discount_percent > 0 ? "text-gray-400" : "invisible"
            }`}
          >
            {Number(old_price).toLocaleString("vi-VN")}đ
          </span>

          {/* Giá bán */}
          <div className="text-lg font-bold text-[#FF5252]">
            {Number(price).toLocaleString("vi-VN")}đ
          </div>
        </div>

        {/* Nút hành động */}
        {/* <button className="w-full cursor-pointer rounded-full bg-[#FF4D4F] px-4 py-2.5 text-sm font-bold tracking-wide text-white uppercase transition-colors duration-200 hover:bg-[#E03E40]">
          LIÊN HỆ
        </button> */}
        <Button variant="destructive">LIÊN HỆ</Button>
      </div>
    </div>
  )
}
