import { refreshApi } from "./auth-api"
import { tokenStorage } from "./token-storage"
import {
  blockSessionRefresh,
  canRefreshSession,
  getSessionRefreshGeneration,
  writeSessionHint,
} from "./logout-state"
import type { AuthResponse } from "@/types/auth.type"
import axios from "axios"

type SessionExpiredHandler = () => void
type SessionRefreshedHandler = (data: AuthResponse) => void

let onSessionExpiredHandler: SessionExpiredHandler | null = null
let onSessionRefreshedHandler: SessionRefreshedHandler | null = null

/**
 * Đăng ký listener từ AuthProvider để đồng bộ trạng thái React
 * khi Refresh Coordinator thực hiện refresh hoặc phát hiện phiên hết hạn.
 */
export const setAuthEventHandlers = (handlers: {
  onSessionExpired?: SessionExpiredHandler
  onSessionRefreshed?: SessionRefreshedHandler
}) => {
  if (handlers.onSessionExpired) {
    onSessionExpiredHandler = handlers.onSessionExpired
  }
  if (handlers.onSessionRefreshed) {
    onSessionRefreshedHandler = handlers.onSessionRefreshed
  }
}

/**
 * Biến lưu Promise refresh đang chạy (Single-Flight Pattern).
 * Đảm bảo chỉ có DUY NHẤT 1 request /refresh được gửi lên NestJS tại một thời điểm,
 * ngăn ngừa lỗi xung đột Refresh Token Rotation khi nhiều request 401 đồng thời.
 */
let ongoingRefreshPromise: Promise<string | null> | null = null
let ongoingRefreshGeneration = -1

export const refreshAccessToken = async (): Promise<string | null> => {
  if (!canRefreshSession()) {
    tokenStorage.clearAccessToken()
    blockSessionRefresh()
    if (onSessionExpiredHandler) {
      onSessionExpiredHandler()
    }
    throw new Error(
      "Refresh token bị chặn cho đến khi trạng thái đăng xuất được xử lý."
    )
  }

  const refreshGeneration = getSessionRefreshGeneration()

  // Reuse only a refresh started in the same auth generation.
  if (ongoingRefreshPromise && ongoingRefreshGeneration === refreshGeneration) {
    return ongoingRefreshPromise
  }

  const refreshPromise = Promise.resolve().then(async () => {
    try {
      const data = await refreshApi()

      if (refreshGeneration !== getSessionRefreshGeneration()) {
        return null
      }

      if (!canRefreshSession()) {
        tokenStorage.clearAccessToken()
        blockSessionRefresh()
        if (onSessionExpiredHandler) {
          onSessionExpiredHandler()
        }
        return null
      }

      // Lưu Access Token mới vào bộ nhớ
      tokenStorage.setAccessToken(data.access_token)

      // Báo cho AuthProvider cập nhật user
      if (onSessionRefreshedHandler) {
        onSessionRefreshedHandler(data)
      }

      return data.access_token
    } catch (error) {
      // Phân biệt lỗi: chỉ xóa phiên nếu backend trả 401/403 (phiên không còn hợp lệ)
      if (axios.isAxiosError(error) && error.response) {
        const status = error.response.status
        if (status === 401 || status === 403) {
          tokenStorage.clearAccessToken()
          writeSessionHint(false)
          if (onSessionExpiredHandler) {
            onSessionExpiredHandler()
          }
        }
      }
      // Không tự ý xóa phiên nếu lỗi mạng (Network Error) hoặc lỗi máy chủ (5xx)
      throw error
    } finally {
      // Giải phóng Promise để các lượt refresh trong tương lai hoạt động bình thường
      if (ongoingRefreshPromise === refreshPromise) {
        ongoingRefreshPromise = null
        ongoingRefreshGeneration = -1
      }
    }
  })

  ongoingRefreshPromise = refreshPromise
  ongoingRefreshGeneration = refreshGeneration
  return refreshPromise
}
