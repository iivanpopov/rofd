import { valibotResolver } from '@hookform/resolvers/valibot'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import * as v from 'valibot'

import type { Product } from '#gen/api/types'

import { Button } from '#common/components/button'
import { Dialog } from '#common/components/dialog'
import { Field } from '#common/components/field'
import { Input } from '#common/components/input'
import { toast } from '#common/components/toast'
import { toResult } from '#common/lib/result'
import {
  addProductMutationOptions,
  getAllProductsQueryKey,
  getProductByIdQueryKey,
  patchProductMutationOptions,
} from '#gen/api/queries'

import styles from './product-form-modal.module.css'

const productFormSchema = v.object({
  title: v.pipe(v.string(), v.trim(), v.minLength(2, 'Title must be at least 2 characters')),
  description: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(5, 'Description must be at least 5 characters'),
  ),
  price: v.pipe(
    v.string(),
    v.trim(),
    v.minLength(1, 'Price is required'),
    v.toNumber(),
    v.minValue(0.01, 'Price must be greater than 0'),
  ),
  category: v.pipe(v.string(), v.trim(), v.minLength(2, 'Category is required')),
})

interface ProductFormModalProps {
  isOpen: boolean
  product?: Product
  onClose: () => void
  onClosed: () => void
}

export const ProductFormModal = ({ isOpen, product, onClose, onClosed }: ProductFormModalProps) => {
  const queryClient = useQueryClient()
  const createMutation = useMutation(addProductMutationOptions())
  const updateMutation = useMutation(patchProductMutationOptions())

  const form = useForm({
    resolver: valibotResolver(productFormSchema),
    defaultValues: {
      title: product?.title ?? '',
      description: product?.description ?? '',
      price: product?.price !== undefined ? String(product.price) : '',
      category: product?.category ?? 'smartphones',
    },
  })

  const isEditing = !!product
  const modalTitle = isEditing ? 'Edit product' : 'Add product'
  const modalDescription = isEditing
    ? 'Update product details.'
    : 'Enter details for the new product.'
  const submitLabel = isEditing ? 'Save changes' : 'Create product'

  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen) onClose()
  }

  const handleOpenChangeComplete = (isNextOpen: boolean) => {
    if (!isNextOpen) onClosed()
  }

  const handleSubmit = form.handleSubmit(async (values) => {
    if (product?.id !== undefined) {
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
        getProductByIdQueryKey({ path: { id: product.id } }),
        (previous) => (previous ? { ...previous, ...result.data } : result.data),
      )
      await queryClient.invalidateQueries({ queryKey: getAllProductsQueryKey() })
      await queryClient.invalidateQueries({ queryKey: ['products', 'catalog'] })
      toast.add({
        title: `Updated "${result.data.title ?? values.title}"`,
        type: 'success',
      })
      onClose()
      return
    }

    const result = await toResult(createMutation.mutateAsync({ body: values }))
    if (!result.ok) return

    await queryClient.invalidateQueries({ queryKey: getAllProductsQueryKey() })
    await queryClient.invalidateQueries({ queryKey: ['products', 'catalog'] })
    toast.add({
      title: `Created "${result.data.title ?? values.title}"`,
      type: 'success',
    })
    onClose()
  })

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Heading>
            <Dialog.Title>{modalTitle}</Dialog.Title>
            <Dialog.Description>{modalDescription}</Dialog.Description>
          </Dialog.Heading>
          <Dialog.Close />
        </Dialog.Header>

        <form noValidate onSubmit={handleSubmit} className={styles.root}>
          <Field.Root invalid={!!form.formState.errors.title}>
            <Field.Label>Title</Field.Label>
            <Input
              isInvalid={!!form.formState.errors.title}
              placeholder="Wireless Mechanical Keyboard"
              {...form.register('title')}
            />
            <Field.Error>{form.formState.errors.title?.message}</Field.Error>
          </Field.Root>

          <Field.Root invalid={!!form.formState.errors.description}>
            <Field.Label>Description</Field.Label>
            <Input
              isInvalid={!!form.formState.errors.description}
              placeholder="Short product summary"
              {...form.register('description')}
            />
            <Field.Error>{form.formState.errors.description?.message}</Field.Error>
          </Field.Root>

          <div className={styles.group}>
            <Field.Root invalid={!!form.formState.errors.price}>
              <Field.Label>Price (USD)</Field.Label>
              <Input
                type="number"
                step="0.01"
                isInvalid={!!form.formState.errors.price}
                placeholder="99.99"
                {...form.register('price')}
              />
              <Field.Error>{form.formState.errors.price?.message}</Field.Error>
            </Field.Root>

            {!isEditing && (
              <Field.Root invalid={!!form.formState.errors.category}>
                <Field.Label>Category</Field.Label>
                <Input
                  isInvalid={!!form.formState.errors.category}
                  placeholder="smartphones"
                  {...form.register('category')}
                />
                <Field.Error>{form.formState.errors.category?.message}</Field.Error>
              </Field.Root>
            )}
          </div>

          <Dialog.Footer>
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={form.formState.isSubmitting}>
              {submitLabel}
            </Button>
          </Dialog.Footer>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  )
}
