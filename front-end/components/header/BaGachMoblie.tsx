"use client"
import { useState, useEffect } from "react"
import { SquareMenu, X, CircleUserRound } from "lucide-react"
import MegaMenuMobile from "@/components/SideBar/MegaMenuMobile"

export default function BaGachMoBile() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden" // Ẩn thanh cuộn trang chính
    } else {
      document.body.style.overflow = "unset" // Mở lại thanh cuộn trang chính
    }

    // Cleanup khi component bị unmount
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [open])

  return (
    <div className="border-r-1 border-gray-500 pr-1 sm:hidden">
      {/* Nút mở Sidebar Drawer */}
      <SquareMenu
        size={40}
        className="cursor-pointer text-gray-500 hover:text-red-500"
        onClick={() => setOpen(true)}
      />

      {/*Mở hambugerMenu */}
      <div
        className={`fixed top-0 left-0 z-9999 h-screen w-screen overflow-y-auto bg-white shadow-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="relative flex items-center border-b p-4 transition-colors duration-300 hover:bg-gray-300">
          <a href="#" className="flex items-center gap-3">
            <CircleUserRound size={40} className="text-gray-500" />
            <span className="rounded-[2rem] bg-[linear-gradient(108deg,#f7434c,#ff6b1b)] px-3 py-2 font-serif text-2xl text-white">
              Đăng nhập/Đăng ký
            </span>
          </a>

          <X
            className="absolute top-4 right-6 cursor-pointer text-gray-500 hover:text-gray-950"
            onClick={() => setOpen(false)}
          />
        </div>

        {/* Khối hiển thị MegaMenuMobile khi menuOpen = true */}
        <MegaMenuMobile onClose={() => setOpen(false)} />
      </div>
      {/* onClose={() => setOpen(false) */}
    </div>
  )
}
