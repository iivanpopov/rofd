import { useMutation, useQueryClient } from "@tanstack/react-query"

import type { Product } from "#api/products"
import { productsQueryKey } from "#api/products"
import { deleteProductById } from "#api/products/$id"
import { AlertDialog } from "#common/components/alert-dialog"
import { toast } from "#common/components/toast"
import { toResult } from "#common/lib/result"

interface DeleteProductDialogProps {
  isOpen: boolean
  product: Product
  onDeleted?: () => void
  onClose: () => void
  onClosed: () => void
}

export const DeleteProductDialog = ({
  isOpen,
  product,
  onDeleted,
  onClose,
  onClosed,
}: DeleteProductDialogProps) => {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({ mutationFn: deleteProductById })

  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen) onClose()
  }

  const handleOpenChangeComplete = (isNextOpen: boolean) => {
    if (!isNextOpen) onClosed()
  }

  const handleConfirm = async () => {
    const result = await toResult(deleteMutation.mutateAsync({ path: { id: product.id } }))
    if (!result.ok) return

    await queryClient.invalidateQueries({ queryKey: productsQueryKey() })
    toast.add({
      title: `Deleted "${product.title}"`,
      type: "success",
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
