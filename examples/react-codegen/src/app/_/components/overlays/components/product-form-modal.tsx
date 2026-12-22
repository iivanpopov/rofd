import type { Product } from "#gen/api/types"
import { ProductForm } from "#app/_/modules/products"
import { Dialog } from "#common/components/dialog"

interface ProductFormModalProps {
  isOpen: boolean
  product?: Product
  onClose: () => void
  onClosed: () => void
}

export const ProductFormModal = ({ isOpen, product, onClose, onClosed }: ProductFormModalProps) => {
  const isEditing = !!product
  const modalTitle = isEditing ? "Edit product" : "Add product"
  const modalDescription = isEditing
    ? "Update product details."
    : "Enter details for the new product."

  const handleOpenChange = (isNextOpen: boolean) => {
    if (!isNextOpen) onClose()
  }

  const handleOpenChangeComplete = (isNextOpen: boolean) => {
    if (!isNextOpen) onClosed()
  }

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

        <ProductForm product={product} onCancel={onClose} onSaved={onClose} />
      </Dialog.Content>
    </Dialog.Root>
  )
}
