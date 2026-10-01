export interface Products {
  id: number
  product_name: string
  price: number
  discount_percent: number
  product_images: ProductImage[]
  old_price?: number | null
}

export interface ProductImage {
  image_url: string
}
export interface Mega {
  products: Products[]
  pagination: Pagination
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}
