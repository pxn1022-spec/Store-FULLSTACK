// import { useNavigate } from "react-router-dom";
import Image from "next/image"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ConfettiButton } from "../velora/confetti"
export interface ProductsDrop {
  id: number
  product_name: string
  price: number
  discount_percent: number
  image_url: string
  sale_price: number
}
export default function ProductsCard({
  product_name,
  id,
  image_url,
  price,
  sale_price,
  discount_percent,
}: ProductsDrop) {
  return (
    <div className="flex h-120 flex-col justify-between rounded-lg border border-ring bg-background p-3 shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Khung chứa ảnh & badge giảm giá */}
      <div className="relative mb-4 aspect-square h-60 w-full cursor-pointer overflow-hidden rounded-lg bg-white">
        {/* Badge giảm giá (chỉ hiện khi có discount) */}

        {discount_percent > 0 && (
          <div className="absolute top-1 left-1 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-red-500 p-5 text-[11px] font-bold text-white shadow-sm">
            -{discount_percent}%
          </div>
        )}

        {/* Ảnh sản phẩm */}
        <Link
          href={`/product-detail/${id}`}
          className="relative block h-full w-full"
        >
          <Image
            src={image_url}
            alt={product_name}
            fill
            className="object-contain transition-transform duration-300 hover:scale-110"
            sizes="240px"
          />
        </Link>
      </div>

      {/* Nội dung thông tin sản phẩm */}
      <div className="flex min-h-20 flex-col justify-between gap-2 px-1 text-center">
        {/* Tên sản phẩm */}
        <h3 className="line-clamp-2 min-h-12 cursor-pointer text-base leading-snug font-bold text-muted-foreground">
          {product_name}
        </h3>

        {/* Giá sản phẩm */}
        <div className="min-h-[28px] items-center justify-center gap-2">
          {/* Giá gốc - luôn chiếm chỗ, nhưng ẩn nếu không có discount */}
          <span
            className={`text-sm line-through decoration-1 sm:text-lg ${
              discount_percent > 0 ? "text-gray-400" : "invisible"
            }`}
          >
            {Number(price).toLocaleString("vi-VN")}đ
          </span>

          {/* Giá bán */}
          <div className="text-lg font-bold text-primary text-red-500 sm:text-2xl">
            {Number(sale_price).toLocaleString("vi-VN")}đ
          </div>
        </div>
        <ConfettiButton className="bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40">
          Thêm vào giỏ hàng 🎉
        </ConfettiButton>
      </div>
    </div>
  )
}
