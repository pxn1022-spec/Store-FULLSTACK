"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { FormTitle } from "./form-title"
import { AuthField } from "./auth-field"
import {
  Mail,
  User,
  Lock,
  Phone,
  Calendar,
  UserPlus,
  Users,
  Loader2,
} from "lucide-react"
import { registerApi } from "@/lib/auth/auth-api"
import { toast } from "react-toastify"
import axios from "axios"
import { getRegistrationInputError } from "@/lib/auth/registration-validation"

export function RegisterForm() {
  const router = useRouter()
  const [gender, setGender] = useState<"male" | "female">("male")
  const [isPending, setIsPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    const email = formData.get("register-email")?.toString().trim() || ""
    const username = formData.get("register-account")?.toString().trim() || ""
    const password = formData.get("register-password")?.toString() || ""
    const phone = formData.get("register-phone")?.toString().trim() || ""
    const birthday = formData.get("register-birthday")?.toString() || ""

    if (!email || !username || !password || !phone || !birthday) {
      setErrorMessage("Vui lòng điền đầy đủ tất cả các trường.")
      return
    }

    const validationError =
      getRegistrationInputError("password", password) ||
      getRegistrationInputError("phone", phone)
    if (validationError) {
      setErrorMessage(validationError)
      return
    }

    try {
      setIsPending(true)
      setErrorMessage("")

      const response = await registerApi({
        email,
        username,
        password,
        full_name: username,
        phone,
        birthday,
        gender: gender === "female" ? "Female" : "Male",
      })

      toast.success(response.message)
      router.replace("/")
    } catch (error) {
      let msg = "Đăng ký thất bại. Vui lòng thử lại sau."
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        msg = Array.isArray(error.response.data.message)
          ? error.response.data.message.join(", ")
          : error.response.data.message
      }
      setErrorMessage(msg)
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Card className="w-full max-w-md shadow-sm">
      <FormTitle>Đăng ký</FormTitle>
      <CardContent>
        <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
          <AuthField
            id="register-email"
            label="Địa chỉ email"
            type="email"
            autoComplete="email"
            icon={Mail}
            placeholder="example@gmail.com"
          />
          <AuthField
            id="register-account"
            label="Tên tài khoản"
            autoComplete="username"
            icon={User}
          />
          <AuthField
            id="register-password"
            label="Mật khẩu (ít nhất 8 ký tự)"
            type="password"
            autoComplete="new-password"
            icon={Lock}
          />
          <p className="-mt-4 text-xs text-muted-foreground">
            Cần có chữ thường, chữ hoa, số và ký tự đặc biệt.
          </p>
          <AuthField
            id="register-phone"
            label="Số điện thoại"
            type="tel"
            autoComplete="tel"
            icon={Phone}
          />
          <p className="-mt-4 text-xs text-muted-foreground">
            Nhập từ 10 đến 12 chữ số, không gồm dấu cách hoặc dấu +.
          </p>
          <AuthField
            id="register-birthday"
            label="Ngày sinh"
            type="date"
            autoComplete="bday"
            icon={Calendar}
          />

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 flex items-end gap-2 text-sm leading-tight font-medium">
              <Users
                className="size-4 shrink-0 text-muted-foreground"
                strokeWidth={1.8}
              />
              <span className="leading-tight">Giới tính</span>{" "}
              <span className="leading-tight text-destructive">*</span>
            </legend>
            <RadioGroup
              value={gender}
              onValueChange={(val) => setGender(val as "male" | "female")}
              className="flex gap-6"
              aria-label="Giới tính"
            >
              <div className="flex items-center gap-2">
                <RadioGroupItem value="male" id="gender-male" />
                <Label htmlFor="gender-male" className="cursor-pointer">
                  Nam
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="female" id="gender-female" />
                <Label htmlFor="gender-female" className="cursor-pointer">
                  Nữ
                </Label>
              </div>
            </RadioGroup>
          </fieldset>

          {errorMessage ? (
            <p className="text-sm text-destructive" role="alert">
              {errorMessage}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="destructive"
            disabled={isPending}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-full font-extrabold uppercase"
          >
            {isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Đang xử lý...</span>
              </>
            ) : (
              <>
                <UserPlus className="size-4" />
                <span>Đăng ký</span>
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
