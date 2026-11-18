"use client"

import { Loader2, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { cn } from "@/lib/utils"
import type { CartQuantityStepperProps } from "@/types/cart.type"

export function CartQuantityStepper({
  quantity,
  stock,
  disabled = false,
  isPending = false,
  size = "sm",
  onDecrease,
  onIncrease,
}: CartQuantityStepperProps) {
  const isTouch = size === "touch"
  const buttonSize = isTouch ? "icon-lg" : "icon-sm"
  const canDecrease = !disabled && !isPending && quantity > 1
  const canIncrease = !disabled && !isPending && quantity < stock

  return (
    <ButtonGroup aria-label="Điều chỉnh số lượng">
      <Button
        type="button"
        variant="outline"
        size={buttonSize}
        disabled={!canDecrease}
        onClick={onDecrease}
        aria-label="Giảm số lượng"
        className={cn(isTouch && "size-10")}
      >
        <Minus className="size-3.5" />
      </Button>

      <ButtonGroupText
        className={cn(
          "justify-center border-border bg-background font-semibold tabular-nums select-none",
          isTouch ? "h-10 min-w-11 px-3 text-sm" : "h-8 min-w-9 px-2 text-xs"
        )}
      >
        {isPending ? (
          <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
        ) : (
          quantity
        )}
      </ButtonGroupText>

      <Button
        type="button"
        variant="outline"
        size={buttonSize}
        disabled={!canIncrease}
        onClick={onIncrease}
        aria-label="Tăng số lượng"
        className={cn(isTouch && "size-10")}
      >
        <Plus className="size-3.5" />
      </Button>
    </ButtonGroup>
  )
}
