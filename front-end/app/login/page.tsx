"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

function FormTitle({ children }: { children: string }) {
  return (
    <CardHeader className="gap-3 text-center">
      <CardTitle className="text-xl font-extrabold tracking-wide uppercase">
        {children}
      </CardTitle>
      <div aria-hidden="true" className="mx-auto h-0.5 w-10 bg-destructive" />
    </CardHeader>
  )
}

function AuthField({
  id,
  label,
  type = "text",
}: {
  id: string
  label: string
  type?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label} <span className="text-destructive">*</span>
      </Label>
      <Input id={id} name={id} type={type} required />
    </div>
  )
}

function LoginForm() {
  return (
    <Card className="w-full max-w-md shadow-sm">
      <FormTitle>Đăng nhập</FormTitle>
      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => event.preventDefault()}
        >
          <AuthField
            id="login-account"
            label="Tên tài khoản hoặc địa chỉ email"
          />
          <AuthField id="login-password" label="Mật khẩu" type="password" />
          <div className="flex items-center gap-2 pt-1">
            <Checkbox id="remember-me" />
            <Label
              htmlFor="remember-me"
              className="cursor-pointer text-muted-foreground"
            >
              Ghi nhớ mật khẩu
            </Label>
          </div>
          <Button
            type="submit"
            variant="destructive"
            className="mt-1 w-full rounded-full font-extrabold uppercase"
          >
            Đăng nhập
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function RegisterForm() {
  return (
    <Card className="w-full max-w-md shadow-sm">
      <FormTitle>Đăng ký</FormTitle>
      <CardContent>
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => event.preventDefault()}
        >
          <AuthField id="register-email" label="Địa chỉ email" type="email" />
          <AuthField id="register-account" label="Tên tài khoản" />
          <AuthField id="register-password" label="Mật khẩu" type="password" />
          <AuthField id="register-phone" label="Số điện thoại" type="tel" />
          <AuthField id="register-birthday" label="Ngày sinh" type="date" />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">
              Giới tính <span className="text-destructive">*</span>
            </legend>
            <RadioGroup
              defaultValue="male"
              className="flex gap-6"
              aria-label="Giới tính"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="male" id="gender-male" />
                <Label htmlFor="gender-male">Nam</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="female" id="gender-female" />
                <Label htmlFor="gender-female">Nữ</Label>
              </div>
            </RadioGroup>
          </fieldset>

          <Button
            type="submit"
            variant="destructive"
            className="mt-1 w-full rounded-full font-extrabold uppercase"
          >
            Đăng ký
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default function AuthForm() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login")

  return (
    <section className="mx-auto w-full max-w-5xl p-4 py-8">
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
