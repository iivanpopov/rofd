import type { ReactNode } from 'react'

import { Toast as ToastPrimitive } from '@base-ui/react/toast'

import XIcon from '~icons/lucide/x'

import { toast } from './lib/toast-manager'

import styles from './toast.module.css'

const ToastList = () => {
  const manager = ToastPrimitive.useToastManager()

  return manager.toasts.map((toastItem) => (
    <ToastPrimitive.Root
      key={toastItem.id}
      toast={toastItem}
      data-tone={toastItem.type ?? 'info'}
      className={styles.notice}
    >
      <ToastPrimitive.Content className={styles.content}>
        <div className={styles.body}>
          {!!toastItem.title && <ToastPrimitive.Title className={styles.title} />}
          {!!toastItem.description && <ToastPrimitive.Description className={styles.description} />}
        </div>
        <ToastPrimitive.Close aria-label="Dismiss notification" className={styles.close}>
          <XIcon />
        </ToastPrimitive.Close>
      </ToastPrimitive.Content>
    </ToastPrimitive.Root>
  ))
}

export interface ToasterProps {
  children: ReactNode
}

export const Toaster = ({ children }: ToasterProps) => (
  <ToastPrimitive.Provider toastManager={toast}>
    {children}
    <ToastPrimitive.Portal>
      <ToastPrimitive.Viewport className={styles.viewport}>
        <ToastList />
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Portal>
  </ToastPrimitive.Provider>
)
