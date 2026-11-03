"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface AuthFieldProps {
  id: string
  label: string
  type?: string
  autoComplete?: string
  required?: boolean
  icon?: LucideIcon
  placeholder?: string
}

export function AuthField({
  id,
  label,
  type = "text",
  autoComplete,
  required = true,
  icon: Icon,
  placeholder,
}: AuthFieldProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPasswordField = type === "password"
  const inputType = isPasswordField ? (showPassword ? "text" : "password") : type

  return (
    <div className="group/field flex flex-col gap-2">
      <Label
        htmlFor={id}
        className="flex items-end gap-2 text-sm font-medium cursor-pointer leading-tight"
      >
        {Icon && (
          <Icon
            className="size-4 shrink-0 text-muted-foreground transition-colors group-focus-within/field:text-destructive"
            strokeWidth={1.8}
          />
        )}
        <span className="leading-tight">{label}</span>
        {required && <span className="text-destructive leading-tight">*</span>}
      </Label>

      <div className="relative flex items-center">
        <Input
          id={id}
          name={id}
          type={inputType}
          autoComplete={autoComplete}
          required={required}
          placeholder={placeholder}
          className={cn(
            "transition-all duration-200",
            isPasswordField && "pr-10"
          )}
        />
        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="text-muted-foreground hover:text-foreground absolute right-3 z-10 cursor-pointer p-0.5 transition-colors focus:outline-none"
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          >
            {showPassword ? (
              <EyeOff className="size-4" strokeWidth={1.8} />
            ) : (
              <Eye className="size-4" strokeWidth={1.8} />
            )}
          </button>
        )}
      </div>
    </div>
  )
}
