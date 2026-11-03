"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { useLogin } from "@/hooks/use-login"
import { FormTitle } from "./form-title"
import { AuthField } from "./auth-field"
import { User, Lock, LogIn } from "lucide-react"
import Spinner from "@/components/ui/Spinner"

export function LoginForm() {
  const [state, dispatchAction, isPending] = useLogin()

  return (
    <Card className="w-full max-w-md shadow-sm">
      <FormTitle>Đăng nhập</FormTitle>

      <CardContent>
        <form action={dispatchAction} className="flex flex-col gap-5">
          <AuthField
            id="account"
            label="Tên tài khoản hoặc số điện thoại"
            autoComplete="username"
            icon={User}
          />

          <AuthField
            id="password"
            label="Mật khẩu"
            type="password"
            autoComplete="current-password"
            icon={Lock}
          />

          <div className="flex items-center gap-2 pt-1">
            <Checkbox id="remember-me" name="remember-me" />
            <Label
              htmlFor="remember-me"
              className="cursor-pointer text-muted-foreground"
            >
              Ghi nhớ mật khẩu
            </Label>
          </div>

          {state.message ? (
            <p className="text-sm text-destructive" role="alert">
              {state.message}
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
                <Spinner />
                <span>Đang đăng nhập...</span>
              </>
            ) : (
              <>
                <LogIn className="size-4" />
                <span>Đăng nhập</span>
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
