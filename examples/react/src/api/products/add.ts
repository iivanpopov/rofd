import type { RequestFetchOptions } from "../_/client"
import type { Product } from "./index"
import { apiClient } from "../_/client"

export interface AddProductBody {
  title: string
  description: string
  price: number
  category: string
}

interface PostProductsAddOptions {
  body: AddProductBody
  options?: RequestFetchOptions
}

export const postProductsAdd = ({ body, options }: PostProductsAddOptions) =>
  apiClient<Product>("/products/add", {
    ...options,
    method: "POST",
    body,
  })
