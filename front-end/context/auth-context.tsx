"use client"

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react"
import type { AuthUser } from "@/types/auth.type"
import { tokenStorage } from "@/lib/auth/token-storage"
import { logoutApi } from "@/lib/auth/auth-api"
import {
  allowSessionRefresh,
  blockSessionRefresh,
  readSessionHint,
  readLogoutPending,
  writeLogoutPending,
  writeSessionHint,
} from "@/lib/auth/logout-state"
import {
  refreshAccessToken,
  setAuthEventHandlers,
} from "@/lib/auth/refresh-coordinator"
import axios from "axios"

interface AuthContextType {
  user: AuthUser | null
  isLoading: boolean
  logoutWarning: string | null
  login: (userData: AuthUser, accessToken: string) => void
  logout: () => Promise<{
    success: boolean
    message?: string
    warning?: string
  }>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [logoutWarning, setLogoutWarning] = useState<string | null>(null)

  // Đăng nhập thành công: Lưu token vào RAM và cập nhật user
  const login = useCallback((userData: AuthUser, accessToken: string) => {
    setLogoutWarning(null)
    const logoutStateSaved = writeLogoutPending(false)
    const sessionHintSaved = writeSessionHint(true)

    if (logoutStateSaved) {
      allowSessionRefresh()
    } else {
      blockSessionRefresh()
      setLogoutWarning(
        "Không thể lưu trạng thái đăng xuất trên thiết bị này. Phiên có thể không được khôi phục sau khi tải lại trang."
      )
    }

    if (logoutStateSaved && !sessionHintSaved) {
      setLogoutWarning(
        "Đăng nhập thành công, nhưng không thể lưu trạng thái khôi phục phiên. Bạn có thể cần đăng nhập lại sau khi tải lại trang."
      )
    }

    tokenStorage.setAccessToken(accessToken)
    setUser(userData)
  }, [])

  // Đăng xuất: Thu hồi token ở backend, dọn dẹp RAM
  const logout = useCallback(async () => {
    blockSessionRefresh()
    const markerSaved = writeLogoutPending(true)
    const sessionHintCleared = writeSessionHint(false)

    tokenStorage.clearAccessToken()
    setUser(null)
    setLogoutWarning(null)

    try {
      await logoutApi()
      const markerCleared = writeLogoutPending(false)
      if (markerCleared && sessionHintCleared) {
        return { success: true }
      }
      return {
        success: true,
        warning:
          "Máy chủ đã thu hồi phiên, nhưng không thể cập nhật đầy đủ trạng thái phiên đã lưu trên thiết bị.",
      }
    } catch (error) {
      let errorMessage = "Đã xảy ra lỗi khi đăng xuất."
      if (axios.isAxiosError(error) && !error.response) {
        errorMessage =
          "Không thể kết nối tới máy chủ để xác nhận thu hồi phiên. Thiết bị đã đăng xuất cục bộ; ứng dụng sẽ thử thu hồi lại khi tải trang."
      }
      if (!markerSaved) {
        errorMessage +=
          " Không thể lưu trạng thái chờ thu hồi; nếu tải lại trang, phiên có thể được khôi phục."
      }
      if (!sessionHintCleared) {
        errorMessage += " Không thể xóa dấu hiệu khôi phục phiên trên thiết bị."
      }

      return {
        success: false,
        message: errorMessage,
      }
    }
  }, [])

  // Khôi phục phiên làm việc khi F5 (Session Restoration)
  useEffect(() => {
    // 1. Đăng ký các handler đồng bộ khi refresh coordinator chạy ngầm
    setAuthEventHandlers({
      onSessionExpired: () => {
        tokenStorage.clearAccessToken()
        setUser(null)
      },
      onSessionRefreshed: (data) => {
        tokenStorage.setAccessToken(data.access_token)
        setUser({ full_name: data.full_name })
      },
    })

    // 2. Tự động kiểm tra phiên HttpOnly Cookie khi load ứng dụng lần đầu
    let isMounted = true

    const restoreSession = async () => {
      try {
        const logoutState = readLogoutPending()
        if (!logoutState.available) {
          blockSessionRefresh()
          if (isMounted) {
            setLogoutWarning(
              "Không thể kiểm tra trạng thái đăng xuất đã lưu. Phiên đăng nhập sẽ không được khôi phục trên lần tải này."
            )
          }
          return
        }

        if (logoutState.pending) {
          blockSessionRefresh()
          try {
            await logoutApi()
          } catch {
            if (isMounted) {
              setLogoutWarning(
                "Chưa thể xác nhận thu hồi phiên đăng nhập. Ứng dụng giữ trạng thái đăng xuất và sẽ thử lại ở lần tải trang tiếp theo."
              )
            }
            return
          }

          const markerCleared = writeLogoutPending(false)
          const sessionHintCleared = writeSessionHint(false)
          if (!markerCleared || !sessionHintCleared) {
            if (isMounted) {
              setLogoutWarning(
                "Máy chủ đã thu hồi phiên, nhưng không thể cập nhật đầy đủ trạng thái phiên đã lưu trên thiết bị."
              )
            }
          }
          return
        }

        const sessionHint = readSessionHint()
        if (!sessionHint.available) {
          blockSessionRefresh()
          if (isMounted) {
            setLogoutWarning(
              "Không thể kiểm tra trạng thái phiên đã lưu. Phiên đăng nhập sẽ không được khôi phục trên lần tải này."
            )
          }
          return
        }

        if (!sessionHint.hasSession) {
          tokenStorage.clearAccessToken()
          setUser(null)
          return
        }

        // Endpoint /refresh trả về cả access_token và full_name (không cần gọi thêm profile)
        await refreshAccessToken()
      } catch {
        if (isMounted) {
          // Phiên không tồn tại, hết hạn hoặc chưa đăng nhập: giữ trạng thái null
          tokenStorage.clearAccessToken()
          setUser(null)
        }
      } finally {
        if (isMounted) {
          // Hoàn tất kiểm tra phiên, tắt trạng thái loading để hiển thị UI phù hợp
          setIsLoading(false)
        }
      }
    }

    restoreSession()

    return () => {
      isMounted = false
    }
  }, [])

  const contextValue = useMemo(
    () => ({ user, isLoading, logoutWarning, login, logout }),
    [user, isLoading, logoutWarning, login, logout]
  )

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("Bạn phải sử dụng useAuth() bên trong AuthProvider.")
  }
  return context
}
