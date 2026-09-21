import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
export function FormTitle({ children }: { children: string }) {
  return (
    <CardHeader className="gap-3 text-center">
      <CardTitle className="text-xl font-extrabold tracking-wide uppercase">
        {children}
      </CardTitle>
      <div aria-hidden="true" className="mx-auto h-0.5 w-10 bg-destructive" />
    </CardHeader>
  )
}

export function AuthField({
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

export function LoginForm() {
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

export function RegisterForm() {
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
