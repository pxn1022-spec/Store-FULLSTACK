export interface LaptopImage {
  id: number
  image_url: string
}

export interface LaptopSub {
  id: number
  product_name: string
  price: number
  discount_percent: number
  product_images: LaptopImage[]
  old_price?: number | null
}

export interface Laptops {
  id: number
  category_name: string
  products: LaptopSub[]
}
