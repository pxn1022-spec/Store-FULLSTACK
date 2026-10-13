import { ShoppingCart } from "lucide-react"

function Cart() {
  return (
    <button className="group relative flex cursor-pointer items-center gap-3 px-3 py-2">
      {/* Badge */}
      <span className="absolute top-0 left-7 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
        0
      </span>

      {/* Icon */}
      <ShoppingCart
        size={36}
        strokeWidth={1.8}
        className="text-sidebar-foreground transition-colors duration-400 group-hover:text-red-500"
      />

      {/* Text */}
      <span className="hidden text-sm font-medium text-muted-foreground transition-colors md:inline">
        Giỏ hàng
      </span>
    </button>
  )
}

export default Cart
