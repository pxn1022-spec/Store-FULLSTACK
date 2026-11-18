import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"
import { tokenStorage } from "@/lib/auth/token-storage"
import { refreshAccessToken } from "@/lib/auth/refresh-coordinator"
import { getApiUrl } from "@/lib/http/api-url"

// Lấy URL gốc của API backend từ cấu hình môi trường
const baseURL = getApiUrl()

// Mở rộng kiểu cấu hình request của Axios để gắn thêm cờ theo dõi việc retry
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  // Đánh dấu request này đã từng thử làm mới token hay chưa, tránh vòng lặp retry vô tận
  _retry?: boolean
}

/**
 * Axios instance cho các API yêu cầu xác thực (Bearer Access Token).
 * - Tự động đính kèm Authorization header từ in-memory tokenStorage.
 * - Tự động gọi refreshAccessToken() theo Single-Flight Pattern khi gặp 401 và retry 1 lần.
 * - Tách biệt hoàn toàn với authClient để tránh vòng lặp vô tận.
 */
export const apiClient = axios.create({
  baseURL,
  // Cho phép gửi kèm cookie (như refresh token dạng HttpOnly) trong các request cross-origin
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

// Interceptor xử lý trước khi request được gửi đi
apiClient.interceptors.request.use(
  (config) => {
    // Lấy access token đang lưu trong bộ nhớ (RAM)
    const token = tokenStorage.getAccessToken()
    if (token) {
      // Đính kèm Bearer token vào header Authorization nếu tồn tại
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Interceptor xử lý response trả về hoặc lỗi phát sinh từ server
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined

    // Nếu gặp lỗi 401 (hết hạn/chưa xác thực) và request này chưa từng retry trước đó
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      // Đánh dấu đã retry để không rơi vào vòng lặp vô tận nếu token mới vẫn bị 401
      originalRequest._retry = true

      try {
        // Gọi hàm làm mới access token (chỉ thực hiện 1 lần duy nhất nếu nhiều request 401 cùng lúc)
        const newAccessToken = await refreshAccessToken()
        if (newAccessToken) {
          // Cập nhật header Authorization với token mới và gửi lại request ban đầu
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        // Trả về lỗi nếu quá trình refresh token thất bại
        return Promise.reject(refreshError)
      }
    }

    // Trả về lỗi gốc cho các trường hợp khác (không phải 401 hoặc đã retry rồi)
    return Promise.reject(error)
  }
)
