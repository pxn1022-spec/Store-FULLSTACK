import { Skeleton } from "@/components/ui/skeleton"

export function SkeletonProductCard() {
  return (
    <div className="flex h-full w-full flex-col gap-3 rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
      {/* Khung ảnh sản phẩm */}
      <Skeleton className="h-40 w-full rounded-lg bg-gray-200" />

      {/* Brand */}
      <Skeleton className="h-3 w-1/3 rounded bg-gray-200" />

      {/* Tên sản phẩm (2 dòng) */}
      <div className="space-y-1.5">
        <Skeleton className="h-4 w-full rounded bg-gray-200" />
        <Skeleton className="h-4 w-4/5 rounded bg-gray-200" />
      </div>

      {/* Giá tiền */}
      <div className="mt-2 flex items-center justify-between">
        <Skeleton className="h-5 w-1/2 rounded bg-gray-200" />
        <Skeleton className="h-4 w-1/4 rounded bg-gray-200" />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <Skeleton className="h-5 w-1/4 rounded bg-gray-200" />
        <Skeleton className="h-4 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="mt-2 grid h-100 w-360 auto-cols-[calc((100%-2*1rem)/2)] grid-flow-col gap-2 overflow-hidden py-2 lg:auto-cols-[calc((100%-4*1rem)/5)]">
      {Array.from({ length: 5 }).map((_, index) => (
        <SkeletonProductCard key={index} />
      ))}
    </div>
  )
}
