"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { CartConfirmDialogProps } from "@/types/cart.type"

export function CartConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Xác nhận",
  isLoading = false,
  onConfirm,
}: CartConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden rounded-2xl border border-border p-0 shadow-xl">
        <DialogHeader className="border-b border-border px-6 py-5 pr-14">
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <Trash2 className="size-5" aria-hidden="true" />
            </div>
            <DialogTitle className="text-base leading-snug font-semibold">
              {title}
            </DialogTitle>
          </div>
        </DialogHeader>
        <div className="px-6 py-5">
          <DialogDescription className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 leading-relaxed">
            {description}
          </DialogDescription>
        </div>
        <DialogFooter className="gap-3 border-t border-border bg-muted/40 px-6 py-4">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-xl px-5"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="min-h-11 rounded-xl bg-destructive px-5 text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90"
            disabled={isLoading}
            onClick={() => void onConfirm()}
          >
            {isLoading ? "Đang xử lý..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
