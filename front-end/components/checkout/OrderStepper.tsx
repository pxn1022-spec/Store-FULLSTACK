"use client"

import { Check, ShoppingCart, ClipboardCheck, PackageCheck } from "lucide-react"
import { cn } from "@/lib/utils"

const STEPS = [
  { id: 1, label: "Giỏ hàng", icon: ShoppingCart },
  { id: 2, label: "Đặt hàng", icon: ClipboardCheck },
  { id: 3, label: "Hoàn tất", icon: PackageCheck },
] as const

export function OrderStepper({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Tiến trình đặt hàng" className="mb-6">
      <ol className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 shadow-xs sm:px-6">
        {STEPS.map((step, idx) => {
          const isCompleted = step.id < currentStep
          const isCurrent = step.id === currentStep
          const Icon = step.icon

          return (
            <li
              key={step.id}
              aria-current={isCurrent ? "step" : undefined}
              className="flex flex-1 items-center gap-2 sm:gap-3"
            >
              <div
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-colors motion-reduce:transition-none sm:size-9",
                  isCompleted &&
                    "border-emerald-600 bg-emerald-600 text-white",
                  isCurrent &&
                    "border-primary bg-primary text-primary-foreground",
                  !isCompleted &&
                    !isCurrent &&
                    "border-border bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Icon className="size-4" aria-hidden="true" />
                )}
              </div>

              <span
                className={cn(
                  "text-xs font-semibold sm:text-sm",
                  isCurrent && "text-foreground",
                  isCompleted && "text-emerald-700 dark:text-emerald-400",
                  !isCompleted && !isCurrent && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>

              {idx < STEPS.length - 1 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "mx-1 h-0.5 flex-1 rounded-full transition-colors motion-reduce:transition-none",
                    isCompleted ? "bg-emerald-600" : "bg-border"
                  )}
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
