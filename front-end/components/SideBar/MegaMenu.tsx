"use client"

import { useState } from "react"
import megaMenuData, { MegaCategory, MenuItem } from "../data/megaMenuData"
import { ChevronRight, Play } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export default function MegaMenu({ onClose = () => {} }: { onClose?: () => void }) {
  const [activeCategory, setActiveCategory] = useState<MegaCategory | null>(
    null
  )
  const [activeSubmenu, setActiveSubMenu] = useState<MenuItem | null>(null)

  return (
    <div
      className="relative flex hidden sm:inline"
      onMouseLeave={() => {
        setActiveCategory(null)
        setActiveSubMenu(null)
      }}
    >
      {/* Menu bên trái */}
      <div className="flex h-full flex-col justify-between border-1 bg-background text-xs font-bold text-muted-foreground">
        {megaMenuData.map((category) => (
          <div
            key={category.id}
            onMouseEnter={() => {
              setActiveCategory(category)
              setActiveSubMenu(null)
            }}
            className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition ${
              activeCategory?.id === category.id
                ? "bg-chart-2 text-white"
                : "hover:bg-gray-100"
            }`}
          >
            <Image
              src={category.icon}
              alt={category.name}
              width={20}
              height={20}
              className="h-5 w-5 dark:brightness-0 dark:invert"
            />
            <span>{category.name}</span>
          </div>
        ))}
      </div>

      {/* Mega Menu bên phải - dùng left-full để bám sát mép menu trái */}
      {activeCategory && (
        <div className="absolute top-0 left-full z-50 min-h-full w-[min(800px,calc(100vw-100%-1rem))] max-w-[calc(100vw-100%-1rem)] overflow-auto bg-background p-6 shadow-xl">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {activeCategory.children.map((child, index) => (
              <div key={index}>
                <div className="mb-3 flex items-center gap-2">
                  <Image
                    src={child.icon}
                    alt={child.title}
                    width={20}
                    height={20}
                    className="h-5 w-5 dark:brightness-0 dark:invert"
                  />
                  <Link
                    href={`/products/${child.id}`}
                    className="font-semibold text-chart-2"

                    onClick={onClose}
                  >
                    {child.title}
                  </Link>
                </div>

                <ul className="space-y-2">
                  {child.items.map((item, itemIndex) => (
                    <li
                      key={itemIndex}
                      className="group relative flex cursor-pointer items-center justify-between text-sm text-muted-foreground hover:text-chart-2"
                      onMouseEnter={() =>
                        setActiveSubMenu(item.submenu ? item : null)
                      }
                    >
                      <div className="flex items-center gap-2">
                        <Play
                          size={7}
                          className="shrink-0 fill-red-600 text-red-600"
                        />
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
                        <ChevronRight size={14} className="text-gray-400" />
                      )}

                      {/* Submenu Level 3 - căn left-full để đẩy sang phải */}
                      {activeSubmenu?.name === item.name && item.submenu && (
                        <div
                          className="absolute top-0 left-full z-50 w-56 rounded-md border bg-background py-2 shadow-xl"
                          onMouseLeave={() => setActiveSubMenu(null)}
                        >
                          {item.submenu.map((sub, i) => (
                            <div
                              key={i}
                              className="flex cursor-pointer items-center gap-2 px-4 py-2 text-xs font-normal text-muted-foreground hover:text-chart-2"
                            >
                              <ChevronRight
                                size={10}
                                className="shrink-0 text-red-500"
                              />
                              <Link
                                href={`/products/${child.id}/${sub.series}`}
                                onClick={onClose}
                              >
                                {sub.name}
                              </Link>
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
