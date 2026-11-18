import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function CartSkeleton() {
  return (
    <div className="mx-auto w-full max-w-360 px-4 py-6 sm:px-6 lg:py-10">
      <Skeleton className="mb-6 h-8 w-56" />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Card>
            <CardContent className="flex items-center justify-between py-4">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-9 w-28" />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4 py-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 border-b border-border pb-4 last:border-b-0 last:pb-0"
                >
                  <Skeleton className="size-4 shrink-0 rounded" />
                  <Skeleton className="size-20 shrink-0 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                  <Skeleton className="h-9 w-28" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:col-span-4 lg:block">
          <Card>
            <CardHeader>
              <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-px w-full" />
              <Skeleton className="h-7 w-full" />
              <Skeleton className="h-11 w-full rounded-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
