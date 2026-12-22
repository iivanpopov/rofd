import { useMutation, useQueryClient } from '@tanstack/react-query'

import type { Product } from '#gen/api/types'

import { AlertDialog } from '#common/components/alert-dialog'
import { toast } from '#common/components/toast'
import { toResult } from '#common/lib/result'
import { deleteProductMutationOptions, getAllProductsQueryKey } from '#gen/api/queries'

interface DeleteProductModalProps {
  isOpen: boolean
  product: Product
  onDeleted?: () => void
  onClose: () => void
  onClosed: () => void
}

export const DeleteProductModal = ({
  isOpen,
  product,
  onDeleted,
  onClose,
  onClosed,
}: DeleteProductModalProps) => {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation(deleteProductMutationOptions())

  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen) onClose()
  }

  const handleOpenChangeComplete = (isNextOpen: boolean) => {
    if (!isNextOpen) onClosed()
  }

  const handleConfirm = async () => {
    if (product.id === undefined) return
    const result = await toResult(deleteMutation.mutateAsync({ path: { id: product.id } }))
    if (!result.ok) return

    await queryClient.invalidateQueries({ queryKey: getAllProductsQueryKey() })
    await queryClient.invalidateQueries({ queryKey: ['products', 'catalog'] })
    toast.add({
      title: `Deleted "${product.title ?? 'product'}"`,
      type: 'success',
    })
    onClose()
    onDeleted?.()
  }

  return (
    <AlertDialog.Root
      open={isOpen}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <AlertDialog.Content>
        <AlertDialog.Header>
          <AlertDialog.Title>Delete product</AlertDialog.Title>
          <AlertDialog.Description>
            Remove &ldquo;{product.title}&rdquo; from the catalog?
          </AlertDialog.Description>
        </AlertDialog.Header>
        <AlertDialog.Footer>
          <AlertDialog.Cancel>Cancel</AlertDialog.Cancel>
          <AlertDialog.Action
            variant="danger"
            isLoading={deleteMutation.isPending}
            onClick={handleConfirm}
          >
            Delete
          </AlertDialog.Action>
        </AlertDialog.Footer>
      </AlertDialog.Content>
    </AlertDialog.Root>
  )
}
