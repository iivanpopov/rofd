import { valibotResolver } from "@hookform/resolvers/valibot"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import * as v from "valibot"

import type { Product } from "#api/products"
import { productsQueryKey } from "#api/products"
import { patchProductById, productByIdQueryKey } from "#api/products/$id"
import { postProductsAdd } from "#api/products/add"
import { toast } from "#common/components/toast"
import { toResult } from "#common/lib/result"

const productFormSchema = v.object({
  title: v.pipe(v.string(), v.trim(), v.minLength(2, "Title must be at least 2 characters")),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(5, "Description must be at least 5 characters"),
  ),
  price: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, "Price is required"),
    v.toNumber(),
    v.minValue(0.01, "Price must be greater than 0"),
  ),
  category: v.pipe(v.string(), v.trim(), v.minLength(2, "Category is required")),
})

interface UseProductFormOptions {
  product?: Product
  onSaved: () => void
}

export const useProductForm = ({ product, onSaved }: UseProductFormOptions) => {
  const queryClient = useQueryClient()
  const createMutation = useMutation({ mutationFn: postProductsAdd })
  const updateMutation = useMutation({ mutationFn: patchProductById })

  const form = useForm({
    resolver: valibotResolver(productFormSchema),
    defaultValues: {
      title: product?.title ?? "",
      description: product?.description ?? "",
      price: product ? String(product.price) : "",
      category: product?.category ?? "smartphones",
    },
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    if (product) {
      const result = await toResult(
        updateMutation.mutateAsync({
          path: { id: product.id },
          body: {
            title: values.title,
            description: values.description,
            price: values.price,
          },
        }),
      )
      if (!result.ok) return

      queryClient.setQueryData<Product>(
        productByIdQueryKey({ path: { id: product.id } }),
        (previous) => (previous ? { ...previous, ...result.data } : result.data),
      )
      await queryClient.invalidateQueries({ queryKey: productsQueryKey() })
      toast.add({
        title: `Updated "${result.data.title}"`,
        type: "success",
      })
      onSaved()
      return
    }

    const result = await toResult(createMutation.mutateAsync({ body: values }))
    if (!result.ok) return

    await queryClient.invalidateQueries({ queryKey: productsQueryKey() })
    toast.add({
      title: `Created "${result.data.title}"`,
      type: "success",
    })
    onSaved()
  })

  return {
    functions: { handleSubmit },
    features: { form },
  }
}
