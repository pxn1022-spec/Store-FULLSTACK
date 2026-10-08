"use client"
import { useState } from "react"
import { SquareMenu, LogIn } from "lucide-react"
import MegaMenuMobile from "@/components/SideBar/MegaMenuMobile"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
export default function BaGachMoBile() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname() // Lấy đường dẫn URL hiện tại

  return (
    <Sheet key={pathname}>
      <SheetTrigger className="sm:hidden">
        <SquareMenu
          size={40}
          className="cursor-pointer text-gray-500 hover:text-red-500"
        />
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle className="text-4xl font-bold text-red-500">
            PC Store
          </SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto">
          <MegaMenuMobile onClose={() => setOpen(false)} />
        </div>
        <SheetFooter>
          <Link href="/login">
            <Button
              type="submit"
              className="h-10 w-full cursor-pointer gap-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 font-medium text-white shadow-md transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
              size="sm"
            >
              <LogIn size={16} />
              Đăng nhập
            </Button>
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
