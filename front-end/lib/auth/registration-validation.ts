import { z } from "zod"

const schemas = {
  password: z
    .string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự.")
    .regex(/[a-z]/, "Mật khẩu phải có ít nhất một chữ thường.")
    .regex(/[A-Z]/, "Mật khẩu phải có ít nhất một chữ hoa.")
    .regex(/\d/, "Mật khẩu phải có ít nhất một chữ số.")
    .regex(/[^A-Za-z0-9\s]/, "Mật khẩu phải có ít nhất một ký tự đặc biệt."),
  phone: z
    .string()
    .regex(/^\d{10,12}$/, "Số điện thoại phải gồm từ 10 đến 12 chữ số."),
}

export function getRegistrationInputError(
  field: keyof typeof schemas,
  value: string
): string {
  return schemas[field].safeParse(value).error?.issues[0]?.message ?? ""
}
