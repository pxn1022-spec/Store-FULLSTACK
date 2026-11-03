"use client"

import Link from "next/link"
import {
  BadgeCheckIcon,
  BellIcon,
  CircleUserRound,
  CreditCardIcon,
  LogOutIcon,
  Loader2,
  LogOut,
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/context/auth-context"
import { useState } from "react"
import { AuthLoading } from "../Loading/Auth-Loading"
import { toast } from "react-toastify"

export default function Users() {
  const { user, isLoading, logout, logoutWarning } = useAuth()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      const result = await logout()
      if (result.success) {
        toast(
          <span className="flex items-center gap-2">
            <LogOut size={18} />
            Đăng xuất thành công!!!
          </span>
        )
        if (result.warning) toast.warning(result.warning)
      } else if (result.message) {
        toast.error(result.message)
      }
    } finally {
      setIsLoggingOut(false)
    }
  }

  // 1. Trạng thái Loading khi ứng dụng đang khôi phục phiên (F5)
  // Ngăn ngừa việc hiển thị nhấp nháy giao diện "Đăng nhập" trước khi phiên được xác thực
  if (isLoading) {
    return <AuthLoading />
  }

  // 2. Trạng thái Chưa đăng nhập
  if (!user) {
    return (
      <div>
        <Link
          href="/login"
          className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2"
        >
          <CircleUserRound
            size={38}
            strokeWidth={1.5}
            className="text-sidebar-foreground transition-colors duration-300 group-hover:text-red-500"
          />

          <div className="hidden flex-col text-left leading-5 md:flex">
            <span className="text-sm font-medium text-muted-foreground">
              Đăng nhập
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              Đăng ký
            </span>
          </div>
        </Link>
        {logoutWarning && (
          <p role="alert" className="max-w-64 text-xs text-destructive">
            {logoutWarning}
          </p>
        )}
      </div>
    )
  }

  // 3. Trạng thái Đã đăng nhập
  // Lấy 2 ký tự đầu viết tắt cho AvatarFallback
  const initials = user.full_name
    ? user.full_name
        .split(" ")
        .map((n) => n[0])
        .slice(-2)
        .join("")
        .toUpperCase()
    : "PC"

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button
              type="button"
              className="group flex cursor-pointer items-center gap-2 p-1"
              aria-label="Menu tài khoản người dùng"
            >
              <Avatar className="size-10">
                {user.avatar_url && (
                  <AvatarImage src={user.avatar_url} alt={user.full_name} />
                )}
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden flex-col text-left leading-4 md:flex">
                <span className="text-xs text-muted-foreground">Xin chào,</span>
                <span className="max-w-[120px] truncate text-sm font-semibold text-foreground group-hover:text-primary">
                  {user.full_name}
                </span>
              </div>
            </button>
          }
        />

        <DropdownMenuContent align="start" className="w-40 rounded-sm">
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
          <DropdownMenuItem
            className="cursor-pointer text-destructive"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <Loader2 className="mr-2 size-4 animate-spin" />
            ) : (
              <LogOutIcon className="mr-2 size-4" />
            )}
            <span>{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

    </>
  )
}
