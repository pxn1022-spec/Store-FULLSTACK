"use client"

import { useState } from "react"
import { LoginForm } from "./login-form"
import { RegisterForm } from "./register-form"

export function AuthTabs() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login")

  return (
    <section className="mx-auto w-full max-w-5xl p-4 py-8">
      {/* Dạng Mobile: Thanh điều hướng Tab với thanh chỉ báo trượt mượt mà */}
      <div
        className="relative mb-6 flex border-b sm:hidden"
        role="tablist"
        aria-label="Chọn biểu mẫu"
      >
        {(["login", "register"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 cursor-pointer py-3 text-center text-sm font-semibold uppercase transition-colors duration-200 ${
              activeTab === tab
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "login" ? "Đăng nhập" : "Đăng ký"}
          </button>
        ))}

        {/* Thanh trượt chỉ báo tab (Sliding Tab Indicator) */}
        <span
          className="absolute bottom-0 left-0 h-0.5 w-1/2 bg-destructive transition-transform duration-300 ease-in-out"
          style={{
            transform:
              activeTab === "login" ? "translateX(0%)" : "translateX(100%)",
          }}
        />
      </div>

      {/* Dạng Mobile: Hiệu ứng trượt ngang mượt mà giữa form Đăng nhập và Đăng ký */}
      <div className="w-full overflow-hidden sm:hidden">
        <div
          className="flex w-[200%] items-start transition-transform duration-300 ease-in-out"
          style={{
            transform:
              activeTab === "login" ? "translateX(0%)" : "translateX(-50%)",
          }}
        >
          <div className="flex w-1/2 justify-center px-1">
            <LoginForm />
          </div>
          <div className="flex w-1/2 justify-center px-1">
            <RegisterForm />
          </div>
        </div>
      </div>

      {/* Dạng Desktop: Hiển thị 2 cột song song như thiết kế gốc */}
      <div className="hidden sm:grid sm:grid-cols-2 sm:items-start sm:justify-items-center sm:gap-12">
        <div className="flex w-full justify-center">
          <LoginForm />
        </div>
        <div className="flex w-full justify-center">
          <RegisterForm />
        </div>
      </div>
    </section>
  )
}
