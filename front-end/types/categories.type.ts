// export interface CategoriesImage {
//   image_url: string
// }
// // export interface Brand {
// //   brand_name: string
// // }

// export interface CategoriesSub {
//   id: number
//   product_name: string
//   price: number
//   discount_percent: number
//   // brands: Brand
//   product_images?: CategoriesImage[]
//   old_price?: number | null
// }

// export interface Categories {
//   id: number
//   category_name: string
//   products: CategoriesSub[]
// }
// type for MegaMenu
export interface Mega {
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
