import type { ComponentProps } from 'react'

import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'

import { cn } from '#common/lib/class-name'

import type { ButtonProps } from '../button'

import { mergeClassName } from '../_/class-name'
import { Button } from '../button'

import styles from './alert-dialog.module.css'

const AlertDialogRoot = (props: AlertDialogPrimitive.Root.Props) => (
  <AlertDialogPrimitive.Root {...props} />
)

const AlertDialogContent = ({
  className,
  children,
  ...props
}: AlertDialogPrimitive.Popup.Props) => (
  <AlertDialogPrimitive.Portal>
    <AlertDialogPrimitive.Backdrop className={styles.overlay} />
    <AlertDialogPrimitive.Viewport className={styles.viewport}>
      <AlertDialogPrimitive.Popup {...props} className={mergeClassName(styles.popup, className)}>
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Viewport>
  </AlertDialogPrimitive.Portal>
)

type AlertDialogHeaderProps = ComponentProps<'div'>

const AlertDialogHeader = ({ className, ...props }: AlertDialogHeaderProps) => (
  <div {...props} className={cn(styles.header, className)} />
)

const AlertDialogTitle = ({ className, ...props }: AlertDialogPrimitive.Title.Props) => (
  <AlertDialogPrimitive.Title {...props} className={mergeClassName(styles.title, className)} />
)

const AlertDialogDescription = ({
  className,
  ...props
}: AlertDialogPrimitive.Description.Props) => (
  <AlertDialogPrimitive.Description
    {...props}
    className={mergeClassName(styles.description, className)}
  />
)

type AlertDialogFooterProps = ComponentProps<'div'>

const AlertDialogFooter = ({ className, ...props }: AlertDialogFooterProps) => (
  <div {...props} className={cn(styles.footer, className)} />
)

type AlertDialogActionProps = ButtonProps

const AlertDialogAction = (props: AlertDialogActionProps) => <Button {...props} />

const AlertDialogCancel = ({
  variant = 'secondary',
  size = 'md',
  ...props
}: AlertDialogPrimitive.Close.Props & Pick<ButtonProps, 'variant' | 'size'>) => (
  <AlertDialogPrimitive.Close {...props} render={<Button variant={variant} size={size} />} />
)

export const AlertDialog = {
  Root: AlertDialogRoot,
  Content: AlertDialogContent,
  Header: AlertDialogHeader,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Footer: AlertDialogFooter,
  Action: AlertDialogAction,
  Cancel: AlertDialogCancel,
}
