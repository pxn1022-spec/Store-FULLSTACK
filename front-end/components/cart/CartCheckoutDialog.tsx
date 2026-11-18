"use client"

import { CheckCircle2, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { formatVnd, type CartCheckoutDialogProps } from "@/types/cart.type"

export function CartCheckoutDialog({
  open,
  onOpenChange,
  selectedItems,
  summary,
  customerName,
}: CartCheckoutDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <ShieldCheck className="size-5 text-primary" />
            <span>Xác nhận thông tin đặt hàng</span>
          </DialogTitle>
          <DialogDescription>
            {customerName
              ? `Đơn hàng chuẩn bị thanh toán cho tài khoản ${customerName}.`
              : "Kiểm tra lại danh sách sản phẩm trước khi hoàn tất đơn hàng."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-60 space-y-2.5 overflow-y-auto rounded-xl border border-border bg-muted/30 p-3">
          {selectedItems.map((item) => (
            <div
              key={item.productId}
              className="flex items-start justify-between gap-3 text-sm"
            >
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 font-medium text-foreground">
                  {item.productName}
                </p>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {formatVnd(item.unitPrice)} x {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-semibold text-foreground tabular-nums">
                {formatVnd(item.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Số lượng sản phẩm</span>
            <span className="tabular-nums">{summary.totalQuantity} món</span>
          </div>
          {summary.discountAmount > 0 && (
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Tiết kiệm khuyến mãi</span>
              <span className="font-medium text-emerald-600 tabular-nums dark:text-emerald-400">
                -{formatVnd(summary.discountAmount)}
              </span>
            </div>
          )}
          <Separator />
          <div className="flex items-center justify-between text-base font-bold">
            <span>Tổng thanh toán</span>
            <span className="text-lg text-red-500 tabular-nums dark:text-red-400">
              {formatVnd(summary.subtotal)}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>
            Giỏ hàng của bạn đã được xác thực tồn kho và sẵn sàng cho bước tạo
            đơn hàng / thanh toán.
          </span>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Quay lại giỏ hàng
          </Button>
          <Button nativeButton={false} render={<Link href={`/checkout?productIds=${selectedItems.map((item) => item.productId).join(",")}`} />}>
            Tiếp tục thanh toán
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
