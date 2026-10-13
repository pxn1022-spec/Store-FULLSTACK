import { cn } from "@/lib/utils"

interface TextShimmerProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode
}

/**
 * A soft light sweep across the text — great for "AI thinking"
 * states and subtle emphasis.
 */
export function TextShimmer({
  className,
  children,
  ...props
}: TextShimmerProps) {
  return (
    <span
      data-slot="text-shimmer"
      className={cn(
        "inline-block bg-[linear-gradient(110deg,var(--text-shimmer-base)_35%,var(--text-shimmer-highlight)_50%,var(--text-shimmer-base)_65%)] bg-[length:250%_100%] bg-clip-text text-transparent motion-safe:animate-shimmer",
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}
