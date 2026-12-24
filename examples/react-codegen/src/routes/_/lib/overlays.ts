import type { Product } from "#gen/api/types"
import { createStore } from "#common/lib/store"

interface OverlayPayloads {
  createProduct: undefined
  editProduct: { product: Product }
  deleteProduct: { product: Product; onDeleted?: () => void }
}

type ActiveOverlay =
  | { name: "createProduct"; payload: undefined }
  | { name: "editProduct"; payload: OverlayPayloads["editProduct"] }
  | { name: "deleteProduct"; payload: OverlayPayloads["deleteProduct"] }

interface OverlayState {
  active: ActiveOverlay | null
  isOpen: boolean
}

type OverlayName = keyof OverlayPayloads

const overlayStateStore = createStore<OverlayState>({ active: null, isOpen: false })

const openOverlay = <TName extends OverlayName>(
  ...args: OverlayPayloads[TName] extends undefined
    ? [name: TName]
    : [name: TName, payload: OverlayPayloads[TName]]
) => {
  const [name, payload] = args
  const active = { name, payload }
  overlayStateStore.set({
    active: active as ActiveOverlay,
    isOpen: true,
  })
}

const closeOverlay = () => {
  const current = overlayStateStore.get()
  if (!current.active || !current.isOpen) return
  overlayStateStore.set({ active: current.active, isOpen: false })
}

const clearOverlay = () => {
  const current = overlayStateStore.get()
  if (current.isOpen) return
  overlayStateStore.set({ active: null, isOpen: false })
}

export const overlays = {
  useState: overlayStateStore.use,
  open: openOverlay,
  close: closeOverlay,
  clear: clearOverlay,
}
