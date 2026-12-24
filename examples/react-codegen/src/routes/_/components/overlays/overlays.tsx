import { overlays } from "#routes/_/lib/overlays"
import { DeleteProductDialog } from "#routes/_/modules/products"

import { ProductFormModal } from "./components/product-form-modal"

export const Overlays = () => {
  const state = overlays.useState()

  const handleClose = overlays.close
  const handleClosed = overlays.clear
  const handleDeleted =
    state.active?.name === "deleteProduct" ? state.active.payload.onDeleted : undefined

  if (!state.active) return null

  if (state.active.name === "createProduct") {
    return (
      <ProductFormModal
        key="create"
        isOpen={state.isOpen}
        onClose={handleClose}
        onClosed={handleClosed}
      />
    )
  }

  if (state.active.name === "editProduct") {
    return (
      <ProductFormModal
        key={`edit-${state.active.payload.product.id}`}
        isOpen={state.isOpen}
        product={state.active.payload.product}
        onClose={handleClose}
        onClosed={handleClosed}
      />
    )
  }

  return (
    <DeleteProductDialog
      key={`delete-${state.active.payload.product.id}`}
      isOpen={state.isOpen}
      product={state.active.payload.product}
      onDeleted={handleDeleted}
      onClose={handleClose}
      onClosed={handleClosed}
    />
  )
}
