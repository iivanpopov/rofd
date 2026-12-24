import type { GetProductsQuery } from "#api/products"

export const ProductSort = {
  DEFAULT: "default",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
  RATING_DESC: "rating_desc",
} as const

export type ProductSort = (typeof ProductSort)[keyof typeof ProductSort]

interface ProductSortView {
  label: string
  sortBy?: GetProductsQuery["sortBy"]
  order?: GetProductsQuery["order"]
}

export const PRODUCT_SORT_VIEW: Record<ProductSort, ProductSortView> = {
  [ProductSort.DEFAULT]: { label: "Featured" },
  [ProductSort.PRICE_ASC]: { label: "Price: Low to High", sortBy: "price", order: "asc" },
  [ProductSort.PRICE_DESC]: { label: "Price: High to Low", sortBy: "price", order: "desc" },
  [ProductSort.RATING_DESC]: { label: "Top Rated", sortBy: "rating", order: "desc" },
}
