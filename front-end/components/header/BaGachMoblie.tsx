"use client"
import { useState } from "react"
import {
  SquareMenu,
  LogIn,
  LogOut,
  BadgeCheckIcon,
  BellIcon,
  CreditCardIcon,
  Loader2,
  ChevronsUpDown,
} from "lucide-react"
import MegaMenuMobile from "@/components/SideBar/MegaMenuMobile"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useAuth } from "@/context/auth-context"
import { toast } from "react-toastify"

export default function BaGachMoBile() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { user, isLoading, logout, logoutWarning } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      const result = await logout()
      if (result.success) {
        toast.success("Đăng xuất thành công.")
        if (result.warning) toast.warning(result.warning)
      } else if (result.message) {
        toast.error(result.message)
      }
    } finally {
      setIsLoggingOut(false)
      setOpen(false)
    }
  }

  const initials = user?.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .slice(-2)
        .join("")
        .toUpperCase()
    : "PC"

  return (
    <Sheet open={open} onOpenChange={setOpen} key={pathname}>
      <SheetTrigger
        className="sm:hidden"
        render={
          <button
            type="button"
            aria-label="Mở menu điều hướng"
            className="cursor-pointer"
          >
            <SquareMenu
              size={40}
              className="text-gray-500 transition-colors hover:text-red-500"
            />
          </button>
        }
      />
      <SheetContent side="left" className="flex h-full flex-col p-0">
        <SheetHeader className="border-b border-border/50 p-4 pb-2">
          <SheetTitle className="text-3xl font-bold text-red-500">
            PC Store
          </SheetTitle>
          <SheetDescription className="sr-only">
            Menu điều hướng
          </SheetDescription>
        </SheetHeader>

        {/* Danh mục sản phẩm */}
        <div className="flex-1 overflow-y-auto">
          <MegaMenuMobile onClose={() => setOpen(false)} />
        </div>

        {/* Users / Footer pinned to bottom */}
        <SheetFooter className="pb-0 pl-0 sm:flex-col">
          {!isLoading && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className="group flex cursor-pointer items-center gap-2 p-2"
                    aria-label="Menu tài khoản"
                  >
                    <Avatar className="size-9 shrink-0">
                      {user.avatar_url && (
                        <AvatarImage
                          src={user.avatar_url}
                          alt={user.full_name}
                        />
                      )}
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex min-w-0 flex-col text-left leading-tight">
                      <span className="text-xs text-muted-foreground">
                        Xin chào,
                      </span>
                      <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                        {user.full_name}
                      </span>
                    </div>
                    <ChevronsUpDown
                      size={20}
                      className="text-muted-foreground"
                    />
                  </button>
                }
              />

              <DropdownMenuContent
                side="bottom"

                sideOffset={-50}
                className="w-50"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-semibold text-foreground">
                    {user.full_name}
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem className="cursor-pointer">
                    <BadgeCheckIcon className="mr-2 size-4" />
                    <span>Hồ sơ cá nhân</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">
                    <CreditCardIcon className="mr-2 size-4" />
                    <span>Lịch sử đơn hàng</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer">
                    <BellIcon className="mr-2 size-4" />
                    <span>Thông báo</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className="cursor-pointer text-destructive focus:text-destructive"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                  >
                    {isLoggingOut ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <LogOut className="mr-2 size-4" />
                    )}
                    <span>
                      {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
                    </span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                href="/login"
                className="w-full"
                onClick={() => setOpen(false)}
              >
                <Button
                  type="button"
                  className="h-10 w-full cursor-pointer gap-2 rounded-xl bg-gradient-to-r from-red-500 to-orange-500 font-medium text-white shadow-md transition-all hover:opacity-90 hover:shadow-lg active:scale-95"
                  size="sm"
                >
                  <LogIn size={16} />
                  Đăng nhập
                </Button>
              </Link>
              {logoutWarning && (
                <p role="alert" className="px-3 text-xs text-destructive">
                  {logoutWarning}
                </p>
              )}
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
