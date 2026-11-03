export interface AuthUser {
  full_name: string
  avatar_url?: string
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface AuthResponse {
  full_name: string
  access_token: string
}

export interface LogoutResponse {
  message: string
}

export interface LoginState {
  message: string
  isSuccess?: boolean
}
