import { useActionState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useAuth } from "@/context/auth-context"
import { loginApi } from "@/lib/auth/auth-api"
import { getSafeLoginRedirect } from "@/lib/auth/login-redirect"
import type { LoginState } from "@/types/auth.type"
import axios from "axios"
import { toast } from "react-toastify"

const initialState: LoginState = {
  message: "",
  isSuccess: false,
}

export function useLogin() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { login } = useAuth()

  async function loginAction(
    _previousState: LoginState,
    formData: FormData
  ): Promise<LoginState> {
    const account = formData.get("account")?.toString()?.trim() || ""
    const password = formData.get("password")?.toString() || ""

    // 1. Kiểm tra validation cơ bản ở client
    if (!account || !password) {
      return {
        message: "Vui lòng nhập đầy đủ tài khoản và mật khẩu.",
        isSuccess: false,
      }
    }

    try {
      // 2. Gửi thông tin đăng nhập đến NestJS (backend trả { full_name, access_token })
      const data = await loginApi({
        username: account,
        password,
      })

      // 3. Cập nhật vào RAM thông qua AuthProvider (tuyệt đối không dùng localStorage)
      login({ full_name: data.full_name }, data.access_token)

      // 4. Thông báo đăng nhập thành công
      toast(" ✅ Đăng nhập thành công!!")

      // 5. Chuyển hướng an toàn (ưu tiên callbackUrl/redirect nếu có, ngược lại về trang chủ)
      router.replace(
        getSafeLoginRedirect(
          searchParams.get("callbackUrl") || searchParams.get("redirect"),
          window.location.origin
        )
      )

      return { message: "", isSuccess: true }
    } catch (error) {
      // 5. Xử lý thông báo lỗi thân thiện, phân biệt rõ lỗi xác thực và lỗi mạng
      let errorMessage = "Đăng nhập thất bại. Vui lòng thử lại sau."

      if (axios.isAxiosError(error)) {
        if (!error.response) {
          errorMessage =
            "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng."
        } else if (error.response.status === 401) {
          errorMessage = "Tên đăng nhập hoặc mật khẩu không chính xác."
        } else if (error.response.data?.message) {
          errorMessage = Array.isArray(error.response.data.message)
            ? error.response.data.message.join(", ")
            : error.response.data.message
        }
      }

      return {
        message: errorMessage,
        isSuccess: false,
      }
    }
  }

  return useActionState(loginAction, initialState)
}
