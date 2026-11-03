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
  const [activeCategoryId, setActiveCategoryId] = useState<
    string | number | null
  >(null)
  const [activeItemName, setActiveItemName] = useState<string | null>(null)

  return (
    <div className="flex w-full flex-col text-foreground">
      {/* 1. Nút toggler Danh Mục Sản Phẩm */}
      <div
        onClick={() => setOpenMenu(!menuOpen)}
        className="flex cursor-pointer items-center justify-between border-t border-b border-border bg-accent/50 px-4 py-3 transition-colors hover:bg-ring/20"
      >
        <div className="flex items-center gap-3">
          <SquareMenu size={20} className="text-primary" />
          <span className="text-lg font-semibold">Danh Mục Sản Phẩm</span>
        </div>
        <ChevronDown
          size={18}
          className={`text-muted-foreground transition-transform duration-200 ${
            menuOpen ? "rotate-180 text-primary" : ""
          }`}
        />
      </div>

      {/* 2. Danh sách Danh Mục (Level 1, 2, 3) */}
      {menuOpen && (
        <div className="border-b border-border">
          {megaMenuData.map((category) => {
            const isCategoryActive = activeCategoryId === category.id

            return (
              <div
                key={category.id}
                className="border-b border-border/50 last:border-none"
              >
                {/* Category Header (Cấp 1) */}
                <div
                  onClick={() =>
                    setActiveCategoryId(isCategoryActive ? null : category.id)
                  }
                  className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-sm font-medium hover:bg-accent/60"
                >
                  <div className="flex items-center gap-3">
                    <Image
                      src={category.icon}
                      alt={category.name}
                      width={18}
                      height={18}
                      className="h-4 w-4 object-contain dark:brightness-0 dark:invert"
                    />
                    <span>{category.name}</span>
                  </div>

                  <ChevronDown
                    size={16}
                    className={`text-muted-foreground transition-transform duration-200 ${
                      isCategoryActive ? "rotate-180 text-primary" : ""
                    }`}
                  />
                </div>

                {/* Children / Nhóm sản phẩm (Cấp 2) */}
                {isCategoryActive && (
                  <div className="bg-muted/40 py-1">
                    {category.children.map((child, index) => (
                      <div key={index} className="py-1">
                        {/* Title nhóm */}
                        <Link
                          href={`/products/${child.id}`}
                          className="block px-6 py-2 text-xs font-bold tracking-wider text-primary uppercase hover:underline"
                          onClick={onClose}
                        >
                          {child.title}
                        </Link>

                        {/* Items trong nhóm */}
                        {child.items.map((item, i) => {
                          const isSubmenuOpen = activeItemName === item.name

                          return (
                            <div key={i}>
                              <div
                                className="flex w-full cursor-pointer items-center justify-between px-8 py-2 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
                                onClick={() => {
                                  if (item.submenu) {
                                    setActiveItemName(
                                      isSubmenuOpen ? null : item.name
                                    )
                                  }
                                }}
                              >
                                <div className="flex items-center gap-2">
                                  <Play
                                    size={6}
                                    className="shrink-0 fill-primary text-primary"
                                  />
                                  {item.submenu ? (
                                    <span className="font-medium select-none">
                                      {item.name}
                                    </span>
                                  ) : (
                                    <Link
                                      href={`/products/${child.id}/${item.series}`}
                                      className="block w-full"
                                      onClick={onClose}
                                    >
                                      {item.name}
                                    </Link>
                                  )}
                                </div>

                                {item.submenu && (
                                  <ChevronDown
                                    size={14}
                                    className={`transition-transform duration-200 ${
                                      isSubmenuOpen ? "rotate-180" : ""
                                    }`}
                                  />
                                )}
                              </div>

                              {/* Submenu Level 3 */}
                              {isSubmenuOpen && item.submenu && (
                                <div className="bg-background/80 py-1 pr-4 pl-12">
                                  {item.submenu.map((sub, j) => (
                                    <Link
                                      key={j}
                                      href={`/products/${child.id}/${sub.series}`}
                                      onClick={onClose}
                                      className="flex items-center gap-2 py-1.5 text-xs text-muted-foreground hover:text-primary"
                                    >
                                      <Play
                                        size={5}
                                        className="shrink-0 fill-muted-foreground"
                                      />
                                      <span>{sub.name}</span>
                                    </Link>
                                  ))}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* 3. Các liên kết Phụ (Khuyến mãi, Hướng dẫn,...) */}
      <div className="flex flex-col border-b border-border py-2 text-lg text-muted-foreground">
        <a
          href="#"
          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ring/20 hover:text-foreground"
        >
          <TicketPercent size={20} className="text-primary" />
          <p>KHUYẾN MÃI</p>
        </a>

        <a
          href="#"
          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ring/20 hover:text-foreground"
        >
          <Info size={20} className="text-primary" />
          <p>THÔNG TIN CÔNG NGHỆ</p>
        </a>

        <a
          href="#"
          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ring/20 hover:text-foreground"
        >
          <HandCoins size={20} className="text-primary" />
          <p>HƯỚNG DẪN THANH TOÁN</p>
        </a>

        <a
          href="#"
          className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-ring/20 hover:text-foreground"
        >
          <Tag size={20} className="text-primary" />
          <p>HÀNG THANH LÝ</p>
        </a>
      </div>

      {/* 4. Giỏ hàng */}
      <div className="flex cursor-pointer items-center justify-between border-b border-border px-2 py-3 hover:bg-ring/20">
        <div className="flex items-center gap-2">
          <Cart />
          <span className="text-sm font-semibold text-primary md:hidden">
            Giỏ hàng
          </span>
        </div>
        <ChevronDown size={16} className="text-muted-foreground" />
      </div>

      {/* 5. Liên hệ & Giờ làm việc */}
      <div className="p-4">
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-background">
              <Clock3 size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Giờ làm việc</p>
              <p>08:00 - 21:30</p>
            </div>
          </div>

          <div className="h-[1px] w-full bg-border" />

          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-background">
              <PhoneCall size={16} className="text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Hotline hỗ trợ</p>
              <p className="font-bold text-primary">999.999.999</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
