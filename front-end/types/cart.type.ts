// Trạng thái kinh doanh của sản phẩm: đang bán, hết hàng hoặc ngừng kinh doanh.
export type CartProductStatus = "ACTIVE" | "OUT_OF_STOCK" | "DISCONTINUED"

// Một cảnh báo của giỏ hàng, kèm ID để biết cảnh báo thuộc sản phẩm nào.
export interface CartWarning {
  productId: number
  message: string
}

// Một dòng sản phẩm hiển thị trong giỏ: thông tin hàng, số lượng, giá và cảnh báo.
export interface CartItem {
  productId: number
  productName: string
  thumbnail: string | null
  quantity: number
  stock: number
  status: CartProductStatus
  price: number
  discount_percent: number
  sale_price: number | null
  unitPrice: number
  originalTotal: number
  discountAmount: number
  subtotal: number
  warnings: string[]
}

// Dữ liệu toàn bộ giỏ do API trả về hoặc frontend dựng lại từ giỏ khách.
export interface CartResponse {
  items: CartItem[]
  totalQuantity: number
  originalTotal: number
  discountAmount: number
  subtotal: number
  warnings: CartWarning[]
}

// Thông tin sản phẩm truyền vào addToCart từ thẻ sản phẩm hoặc trang chi tiết.
export interface AddToCartProductInput {
  id: number
  product_name: string
  price: number
  discount_percent: number
  sale_price: number | null
  image_url?: string | null
  quantity?: number
  status?: CartProductStatus
}

// Dữ liệu một sản phẩm lưu trong localStorage khi người dùng chưa đăng nhập.
export interface GuestCartStorageItem {
  productId: number
  productName: string
  thumbnail: string | null
  quantity: number
  stock: number
  status: CartProductStatus
  price: number
  discount_percent: number
  sale_price: number | null
  unitPrice: number
}

// Payload từng sản phẩm khi gộp giỏ hàng tạm của khách lên server
export interface MergeCartItemPayload {
  productId: number
  quantity: number
}

// Tùy chọn khi thêm sản phẩm vào giỏ hàng
export interface AddToCartOptions {
  openDrawer?: boolean // Tự động mở drawer giỏ hàng sau khi thêm
  silent?: boolean // Không hiện thông báo toast khi thêm thành công
}

// Thông tin tổng hợp của các sản phẩm đang được tick chọn để thanh toán
export interface CartSelectedSummary {
  count: number // Số dòng sản phẩm được chọn, không phải tổng số món.
  totalQuantity: number // Tổng số món của các dòng được chọn.
  originalTotal: number
  discountAmount: number
  subtotal: number
}

// Kiểu dữ liệu và các hàm mà CartContext cung cấp cho toàn bộ ứng dụng
export interface CartContextType {
  items: CartItem[]
  selectedIds: number[]
  totalQuantity: number
  originalTotal: number
  discountAmount: number
  subtotal: number
  selectedSummary: CartSelectedSummary
  warnings: CartWarning[]
  isLoading: boolean
  pendingItemIds: number[]
  isClearing: boolean
  isDrawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  setDrawerOpen: (open: boolean) => void
  addToCart: (
    product: AddToCartProductInput,
    quantity?: number,
    options?: AddToCartOptions
  ) => Promise<boolean>
  updateQuantity: (productId: number, quantity: number) => Promise<void>
  removeItem: (productId: number) => Promise<void>
  removeSelectedItems: () => Promise<void>
  clearCart: () => Promise<void>
  toggleSelect: (productId: number) => void
  toggleSelectAll: () => void
  ensureSelected: (productId: number) => void
  refreshCart: () => Promise<void>
}

// Trạng thái xác nhận xóa của CartPageClient: xóa mục đã chọn, xóa tất cả hoặc đóng hộp thoại.
export type ConfirmAction = "selected" | "all" | null

// Props của CartCheckoutDialog: hiển thị các món đã chọn và tóm tắt tiền, chưa tạo đơn hàng.
export interface CartCheckoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedItems: CartItem[]
  summary: CartSelectedSummary
  customerName?: string
}

// Props của CartConfirmDialog: nội dung và hành động khi xác nhận xóa nhiều món hoặc cả giỏ.
export interface CartConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel?: string
  isLoading?: boolean
  onConfirm: () => Promise<void> | void
}

// Props của CartQuantityStepper: số lượng, giới hạn tồn kho và callback cho nút tăng/giảm.
export interface CartQuantityStepperProps {
  quantity: number
  stock: number
  disabled?: boolean
  isPending?: boolean
  size?: "sm" | "touch"
  onDecrease: () => void
  onIncrease: () => void
}

// Props của CartProductThumbnail: ảnh, liên kết trang chi tiết và callback khi bấm vào ảnh.
export interface CartProductThumbnailProps {
  productId: number
  productName: string
  thumbnail: string | null
  className?: string
  sizes?: string
  onNavigate?: () => void
}

// Định dạng số tiền thành chuỗi tiền Việt để hiển thị; số không hợp lệ được thay bằng 0.
export function formatVnd(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0
  return `${safeAmount.toLocaleString("vi-VN")} đ`
}

// Chỉ cho chọn mua hàng đang bán, còn tồn và có số lượng trong giỏ không vượt tồn kho.
export function isCartItemPurchasable(item: CartItem): boolean {
  return (
    item.status === "ACTIVE" &&
    item.stock > 0 &&
    item.quantity > 0 &&
    item.quantity <= item.stock
  )
}
