import axios from "axios"
import type {
  AuthResponse,
  LoginCredentials,
  LogoutResponse,
  RegisterCredentials,
  RegisterResponse,
} from "@/types/auth.type"
import { getApiUrl } from "@/lib/http/api-url"

const baseURL = getApiUrl()

/**
 * Axios instance chuyên biệt cho các thao tác Auth (login, refresh, logout).
 * - withCredentials: true bắt buộc để trình duyệt tự động đính kèm và nhận cookie HttpOnly.
 * - KHÔNG gắn 401 retry interceptor tại client này để tránh vòng lặp vô tận (infinite loop).
 */
export const authClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
})

export const loginApi = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await authClient.post<AuthResponse>("/login", credentials)
  return response.data
}

export const refreshApi = async (): Promise<AuthResponse> => {
  const response = await authClient.post<AuthResponse>("/refresh")
  return response.data
}

export const logoutApi = async (): Promise<LogoutResponse> => {
  const response = await authClient.post<LogoutResponse>("/logout")
  return response.data
}

export const registerApi = async (
  data: RegisterCredentials
): Promise<RegisterResponse> => {
  const response = await authClient.post<RegisterResponse>("/register", data)
  return response.data
}
