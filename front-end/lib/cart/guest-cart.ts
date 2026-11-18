import type {
  AddToCartProductInput,
  CartItem,
  CartResponse,
  GuestCartStorageItem,
} from "@/types/cart.type"

/** Key lưu trữ giỏ hàng của khách (chưa đăng nhập) trong localStorage */
export const GUEST_CART_STORAGE_KEY = "pc_store_guest_cart_v1"

/** Giá trị mặc định cho giỏ hàng trống */
export const EMPTY_CART_RESPONSE: CartResponse = {
  items: [],
  totalQuantity: 0,
  originalTotal: 0,
  discountAmount: 0,
  subtotal: 0,
  warnings: [],
}

/** Kiểm tra code có đang chạy trên trình duyệt hay không (tránh lỗi khi SSR) */
function isBrowser(): boolean {
  return typeof window !== "undefined"
}

/**
 * Tính đơn giá cuối cùng của sản phẩm (đã làm tròn).
 * Ưu tiên `salePrice` nếu hợp lệ (> 0), ngược lại tính theo `discountPercent`.
 */
export function resolveUnitPrice(
  price: number,
  discountPercent: number,
  salePrice: number | null
): number {
  const safePrice = Number.isFinite(price) ? price : 0
  const safeDiscount = Number.isFinite(discountPercent) ? discountPercent : 0
  if (salePrice != null && Number.isFinite(salePrice) && salePrice > 0) {
    return Math.round(salePrice)
  }
  return Math.round(safePrice * (1 - safeDiscount / 100))
}

/**
 * Đọc danh sách sản phẩm trong giỏ hàng guest từ localStorage.
 * Tự động lọc bỏ các phần tử không hợp lệ (thiếu productId/quantity hoặc không phải số nguyên dương).
 */
export function readGuestCart(): GuestCartStorageItem[] {
  if (!isBrowser()) return []
  try {
    const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is GuestCartStorageItem =>
        Boolean(entry) &&
        typeof entry.productId === "number" &&
        Number.isInteger(entry.productId) &&
        entry.productId > 0 &&
        typeof entry.quantity === "number" &&
        Number.isInteger(entry.quantity) &&
        entry.quantity > 0
    )
  } catch {
    // Trả về mảng rỗng nếu dữ liệu JSON bị hỏng hoặc không truy cập được localStorage
    return []
  }
}

/**
 * Ghi danh sách sản phẩm guest vào localStorage.
 * Nếu giỏ hàng trống thì xóa luôn key để giữ storage sạch sẽ.
 */
export function writeGuestCart(items: GuestCartStorageItem[]): void {
  if (!isBrowser()) return
  try {
    if (items.length === 0) {
      window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
      return
    }
    window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

/** Xóa toàn bộ dữ liệu giỏ hàng guest khỏi localStorage */
export function clearGuestCartStorage(): void {
  if (!isBrowser()) return
  try {
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

/**
 * Chuyển đổi danh sách item lưu trong localStorage thành cấu trúc `CartResponse`
 * đầy đủ (tính tổng tiền, giảm giá và các cảnh báo tồn kho/trạng thái).
 */
export function buildCartFromGuestItems(
  guestItems: GuestCartStorageItem[]
): CartResponse {
  const items: CartItem[] = guestItems.map((entry) => {
    const price = Number(entry.price) || 0
    const discountPercent = Number(entry.discount_percent) || 0
    const salePrice = entry.sale_price == null ? null : Number(entry.sale_price)
    const unitPrice = resolveUnitPrice(price, discountPercent, salePrice)
    // Mặc định tồn kho là 99 nếu dữ liệu lưu trữ không có thông tin stock
    const stock = typeof entry.stock === "number" ? entry.stock : 99
    const status = entry.status || (stock > 0 ? "ACTIVE" : "OUT_OF_STOCK")
    const warnings: string[] = []

    // Kiểm tra các trạng thái bất thường của sản phẩm để cảnh báo người dùng
    if (status === "OUT_OF_STOCK" || stock <= 0) {
      warnings.push("Sản phẩm hiện đã hết hàng.")
    }
    if (status === "DISCONTINUED") {
      warnings.push("Sản phẩm đã ngừng kinh doanh.")
    }
    if (status === "ACTIVE" && stock > 0 && entry.quantity > stock) {
      warnings.push(`Số lượng trong giỏ vượt tồn kho hiện tại (${stock}).`)
    }

    const originalTotal = price * entry.quantity
    const lineSubtotal = unitPrice * entry.quantity

    return {
      productId: entry.productId,
      productName: entry.productName,
      thumbnail: entry.thumbnail ?? null,
      quantity: entry.quantity,
      stock,
      status,
      price,
      discount_percent: discountPercent,
      sale_price: salePrice,
      unitPrice,
      originalTotal,
      // Đảm bảo số tiền giảm không âm trong trường hợp giá sale cao hơn giá gốc
      discountAmount: Math.max(0, originalTotal - lineSubtotal),
      subtotal: lineSubtotal,
      warnings,
    }
  })

  // Tổng hợp số lượng, tổng tiền và gom tất cả cảnh báo từ từng item
  return {
    items,
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    originalTotal: items.reduce((sum, item) => sum + item.originalTotal, 0),
    discountAmount: items.reduce((sum, item) => sum + item.discountAmount, 0),
    subtotal: items.reduce((sum, item) => sum + item.subtotal, 0),
    warnings: items.flatMap((item) =>
      item.warnings.map((message) => ({
        productId: item.productId,
        message,
      }))
    ),
  }
}

/**
 * Chuyển đổi dữ liệu sản phẩm đầu vào (`AddToCartProductInput`) sang định dạng
 * `GuestCartStorageItem` để lưu trữ vào localStorage.
 */
export function toGuestStorageItem(
  product: AddToCartProductInput,
  quantity: number
): GuestCartStorageItem {
  const price = Number(product.price) || 0
  const discountPercent = Number(product.discount_percent) || 0
  const salePrice =
    product.sale_price == null ? null : Number(product.sale_price)
  const stock =
    typeof product.quantity === "number" && product.quantity >= 0
      ? product.quantity
      : 99
  const status =
    product.status ?? (stock > 0 ? "ACTIVE" : "OUT_OF_STOCK")

  return {
    productId: product.id,
    productName: product.product_name,
    thumbnail: product.image_url ?? null,
    quantity,
    stock,
    status,
    price,
    discount_percent: discountPercent,
    sale_price: salePrice,
    unitPrice: resolveUnitPrice(price, discountPercent, salePrice),
  }
}
