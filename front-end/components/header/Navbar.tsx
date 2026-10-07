"use client"
import {
  SquareMenu,
  TicketPercent,
  Info,
  HandCoins,
  Tag,
  ChevronDown,
} from "lucide-react"
import MegaMenu from "@/components/SideBar/MegaMenu"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
// import MegaMenu from "./MegaMenu.js"
export default function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <div className="flex items-center justify-center shadow-lg">
      <nav className="relative hidden w-360 items-center justify-between px-6 py-2 text-sm font-bold text-muted-foreground shadow-lg sm:flex">
        {/* Danh mục sản phẩm */}
        <button
          onClick={() => setOpen(!open)}
          className="flex cursor-pointer items-center gap-2"
        >
          <SquareMenu />
          <span>DANH MỤC SẢN PHẨM</span>
          <ChevronDown size={18} color="red" />
        </button>
        {open && (
          <div className="absolute top-full left-0 z-50 mt-1 font-normal">
            <MegaMenu onClose={() => setOpen(false)} />
          </div>
        )}

        {/* Khuyến mãi */}
        <a href="#" className="flex items-center gap-2">
          <TicketPercent />
          <span>KHUYẾN MÃI</span>
        </a>

        {/* Thông tin công nghệ */}
        <a href="#" className="flex items-center gap-2">
          <Info />
          <span>THÔNG TIN CÔNG NGHỆ</span>
        </a>

        {/* Hướng dẫn thanh toán */}
        <a href="#" className="flex items-center gap-2">
          <HandCoins />
          <span>HƯỚNG DẪN THANH TOÁN</span>
        </a>

        {/* Hàng thanh lý */}
        <a href="#" className="flex items-center gap-2">
          <Tag />
          <span>HÀNG THANH LÝ</span>
        </a>
      </nav>
    </div>
  )
}
