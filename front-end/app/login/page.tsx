"use client"

import { RegisterForm, LoginForm } from "@/components/ui/formlogin"
import { useState } from "react"

export default function AuthForm() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login")

  return (
    <section className="mx-auto w-full max-w-5xl p-4 py-8">
      {/* Dạng Moblie */}
      <div
        className="mb-6 flex border-b sm:hidden"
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
            className={`flex-1 border-b-2 py-3 text-center text-sm font-semibold uppercase transition-colors ${
              activeTab === tab
                ? "border-destructive text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab === "login" ? "Đăng nhập" : "Đăng ký"}
          </button>
        ))}
      </div>
      {/* Dạng deskop */}
      <div className="grid grid-cols-1 items-start justify-items-center gap-8 sm:grid-cols-2 sm:gap-12">
        <div
          className={
            activeTab === "login"
              ? "flex w-full justify-center"
              : "hidden w-full sm:flex sm:justify-center"
          }
        >
          <LoginForm />
        </div>
        <div
          className={
            activeTab === "register"
              ? "flex w-full justify-center"
              : "hidden w-full sm:flex sm:justify-center"
          }
        >
          <RegisterForm />
        </div>
      </div>
    </section>
  )
}
