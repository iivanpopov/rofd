import { overlays } from "#app/_/lib/overlays"

import { DeleteProductModal } from "./components/delete-product-modal"
import { ProductFormModal } from "./components/product-form-modal"

export const Overlays = () => {
  const state = overlays.useState()

  if (!state.active) return null

  if (state.active.name === "createProduct") {
    return (
      <ProductFormModal
        key="create"
        isOpen={state.isOpen}
        onClose={overlays.close}
        onClosed={overlays.clear}
      />
    )
  }

  if (state.active.name === "editProduct") {
    return (
      <ProductFormModal
        key={`edit-${state.active.payload.product.id}`}
        isOpen={state.isOpen}
        product={state.active.payload.product}
        onClose={overlays.close}
        onClosed={overlays.clear}
      />
    )
  }

  return (
    <DeleteProductModal
      key={`delete-${state.active.payload.product.id}`}
      isOpen={state.isOpen}
      product={state.active.payload.product}
      onDeleted={state.active.payload.onDeleted}
      onClose={overlays.close}
      onClosed={overlays.clear}
    />
  )
}
