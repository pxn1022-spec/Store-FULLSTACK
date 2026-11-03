import axios from "axios"
import type {
  AuthResponse,
  LoginCredentials,
  LogoutResponse,
} from "@/types/auth.type"

const baseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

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

export interface RegisterCredentials {
  username: string
  password: string
  email: string
  full_name?: string
  phone: string
  gender?: "Male" | "Female" | "Other"
  birthday: string
}

export interface RegisterResponse {
  message: string
}

export const registerApi = async (
  data: RegisterCredentials
): Promise<RegisterResponse> => {
  const response = await authClient.post<RegisterResponse>("/register", data)
  return response.data
}
