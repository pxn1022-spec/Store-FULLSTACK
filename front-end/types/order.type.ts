export type OrderSource = "CART" | "BUY_NOW"

export interface CartItem {
  id: number
  productId: number
  productName: string
  sku: string
  thumbnail: string | null
  originalPrice: number
  discountPercent: number
  unitPrice: string
  quantity: number
  stock: number
  status: string
  lineTotal: string
}

export interface CartResponse {
  items: CartItem[]
  totalItems: number
  totalAmount: string
}

export interface UserProfile {
  id: number
  full_name: string
  phone: string | null
}

export interface PaymentMethod {
  id: number
  method_name: string
  description: string | null
}

export interface OrderPreviewItem {
  productId: number
  productName: string
  sku: string
  thumbnail: string | null
  unitPrice: string
  quantity: number
  subtotal: string
  stock: number
}

export interface OrderSummary {
  items: OrderPreviewItem[]
  totalAmount: string
  shippingFee: string
  discountAmount: string
  finalAmount: string
}

export interface CreateOrderPayload {
  source: OrderSource
  productIds?: number[]
  productId?: number
  quantity?: number
  paymentMethodId: number
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  note: string
  expectedItems?: Array<{ productId: number; unitPrice: string }>
}

export interface OrderDetailItem {
  id: number
  productId: number
  productName: string
  productThumbnail: string | null
  sku: string | null
  unitPrice: string
  quantity: number
  subtotal: string
}

export interface OrderDetail {
  id: number
  orderCode: string
  status: string
  totalAmount: string
  shippingFee: string
  discountAmount: string
  finalAmount: string
  receiverName: string
  receiverPhone: string
  shippingAddress: string
  note: string
  createdAt: string
  paymentMethod: {
    id: number
    methodName: string
    description: string | null
  }
  items: OrderDetailItem[]
}
