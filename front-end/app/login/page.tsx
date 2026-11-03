import type { Metadata } from "next"
import { Suspense } from "react"
import { AuthTabs } from "@/components/auth/auth-tabs"
import Spinner from "@/components/ui/Spinner"

export const metadata: Metadata = {
  title: "Đăng nhập & Đăng ký | Cửa hàng điện tử",
  description:
    "Đăng nhập hoặc đăng ký tài khoản để quản lý đơn hàng, theo dõi giao dịch và nhận nhiều ưu đãi độc quyền.",
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto w-full max-w-5xl p-4 py-8">
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        </section>
      }
    >
      <AuthTabs />
    </Suspense>
  )
}
