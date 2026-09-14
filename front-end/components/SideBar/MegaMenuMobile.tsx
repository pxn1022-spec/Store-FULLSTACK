"use client"
import { useState } from "react"
import megaMenuData from "@/components/data/megaMenuData"
import {
  SquareMenu,
  TicketPercent,
  Info,
  HandCoins,
  Tag,
  ChevronDown,
  Clock3,
  PhoneCall,
  Play,
} from "lucide-react"
import Cart from "../Header/Cart"
import Image from "next/image"
import Link from "next/link"

export default function MegaMenuMobile({ onClose }: { onClose: () => void }) {
  const [menuOpen, setOpenMenu] = useState(false)
  // Lưu ID của Category và Submenu để toggle dễ dàng
  const [activeCategoryId, setActiveCategoryId] = useState<
    string | number | null
  >(null)
  const [activeItemName, setActiveItemName] = useState<string | null>(null)

  return (
    <div className="bg-white sm:hidden">
      {/* Nút mở menu */}
      <div
        onClick={() => setOpenMenu(!menuOpen)}
        className={`flex cursor-pointer items-center gap-2 p-4 transition-colors duration-300 ${
          menuOpen ? "bg-gray-200" : "hover:bg-gray-100"
        }`}
      >
        <SquareMenu
          size={35}
          className="cursor-pointer text-gray-500 hover:text-red-500"
        />
        <span className="font-serif text-lg text-gray-500">
          Danh Mục Sản Phẩm
        </span>
        <ChevronDown
          className={`mr-2 ml-auto transition-transform duration-200 ${
            menuOpen ? "-rotate-180 text-orange-500" : ""
          }`}
        />
      </div>

      {/* Danh sách category */}
      {menuOpen && (
        <div>
          {megaMenuData.map((category) => (
            <div
              key={category.id}
              className="border-b border-gray-300 hover:bg-gray-100"
            >
              {/* Category Header */}
              <div
                onClick={() =>
                  setActiveCategoryId(
                    activeCategoryId === category.id ? null : category.id
                  )
                }
                className="flex w-full cursor-pointer items-center justify-between p-4"
              >
                <div className="flex items-center gap-2">
                  <Image
                    src={category.icon}
                    alt={category.name}
                    width={20}
                    height={20}
                    className="h-5 w-5"
                  />
                  <span>{category.name}</span>
                </div>

                <ChevronDown
                  className={`transition-transform duration-200 ${
                    activeCategoryId === category.id ? "-rotate-180" : ""
                  }`}
                />
              </div>

              {/* Children */}
              {activeCategoryId === category.id && (
                <div className="bg-gray-50">
                  {category.children.map((child, index) => (
                    <div
                      key={index}
                      className="border-t border-transparent [background-image:linear-gradient(to_right,#ffffff,#ffffff),linear-gradient(to_right,rgb(255,0,0),rgb(255,127,0),rgb(255,255,0),rgb(0,255,0),rgb(0,0,255),rgb(75,0,130),rgb(148,0,211))] [background-clip:padding-box,_border-box] bg-origin-border"
                    >
                      <Link
                        href={`/products/${child.id}`}
                        className="px-6 py-3 font-semibold text-orange-500"
                        onClick={onClose}
                      >
                        {child.title}
                      </Link>

                      {child.items.map((item, i) => (
                        <div key={i}>
                          {/* Item */}
                          <div className="flex w-full cursor-pointer items-center justify-between px-8 py-2 text-gray-500 hover:bg-orange-500 hover:text-white">
                            <div className="flex items-center gap-2">
                              <Play size={7} fill="#e53935" color="#e53935" />
                              {item.submenu ? (
                                // TH1: Có submenu -> Không cho click chuyển trang, chỉ làm tiêu đề hover
                                <span className="select-none">{item.name}</span>
                              ) : (
                                // TH2: Không có submenu -> Cho click chuyển trang & đóng menu bình thường
                                <Link
                                  href={`/products/${child.id}/${item.series}`}
                                  onClick={onClose}
                                >
                                  {item.name}
                                </Link>
                              )}
                            </div>
                            {item.submenu && (
                              <ChevronDown
                                className={`transition-transform duration-200 ${
                                  activeItemName === item.name
                                    ? "rotate-180"
                                    : ""
                                }`}
                                size={16}
                              />
                            )}
                          </div>

                          {/* Submenu Level 3 */}
                          {activeItemName === item.name && item.submenu && (
                            <div className="bg-white">
                              {item.submenu.map((sub, j) => (
                                <div
                                  key={j}
                                  className="flex cursor-pointer items-center gap-2 px-12 py-2 hover:bg-gray-100"
                                >
                                  <Play
                                    size={7}
                                    fill="#e53935"
                                    color="#e53935"
                                  />
                                  <Link
                                    href={`/products/${child.id}/${sub.series}`}
                                  >
                                    {sub.name}
                                  </Link>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Khuyến Mãi / Khác */}
      <div className="flex w-full flex-col gap-3 text-lg text-gray-500">
        <a
          href="#"
          className="flex items-center gap-2 py-1 pl-4 hover:bg-gray-100"
        >
          <TicketPercent size={35} />
          <span>KHUYẾN MÃI</span>
        </a>

        <a
          href="#"
          className="flex items-center gap-2 py-1 pl-4 hover:bg-gray-100"
        >
          <Info size={35} />
          <span>THÔNG TIN CÔNG NGHỆ</span>
        </a>

        <a
          href="#"
          className="flex items-center gap-2 py-1 pl-4 hover:bg-gray-100"
        >
          <HandCoins size={35} />
          <span>HƯỚNG DẪN THANH TOÁN</span>
        </a>

        <a
          href="#"
          className="flex items-center gap-2 py-1 pl-4 hover:bg-gray-100"
        >
          <Tag size={35} />
          <span>HÀNG THANH LÝ</span>
        </a>
      </div>

      {/* Giỏ hàng */}
      <div className="mt-2 flex cursor-pointer items-center hover:bg-gray-200">
        <Cart />
        <h1 className="ml-1 text-lg text-orange-500">Giỏ hàng / 0đ</h1>
        <ChevronDown className="mr-6 ml-auto transition-transform duration-200" />
      </div>

      {/* Liên hệ, Giờ làm việc */}
      <div className="mt-5 flex w-full max-w-xl rounded-full bg-gray-100">
        <div className="flex flex-1 items-center gap-3 px-6 py-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-full border-4 border-orange-500">
            <Clock3 size={22} className="text-orange-500" />
          </div>
          <span className="font-semibold text-gray-600">08:00 - 21:30</span>
        </div>

        <div className="w-[2px] bg-white"></div>

        <div className="flex flex-1 items-center justify-center gap-3 px-6 py-5">
          <PhoneCall size={30} className="text-orange-500" />
          <span className="font-semibold text-gray-600">999.999.999</span>
        </div>
      </div>
    </div>
  )
}
