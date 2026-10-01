export interface ProductDetail {
  id: number
  product_name: string
  sku: string
  price: number
  sale_price: number
  discount_percent: number
  quantity: number
  sold: number
  short_description: string
  description: string
  brands: Brands
  categories: Categories
  product_images: ProductImage[]
  product_specifications: ProductSpecification[]
}

export interface Brands {
  id: number
  brand_name: string
}

export interface Categories {
  id: number
  category_name: string
}

export interface ProductImage {
  id: number
  image_url: string
}

export interface ProductSpecification {
  id: number
  spec_name: string
  spec_value: string
}
