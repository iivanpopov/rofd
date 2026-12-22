import type { ComponentProps } from 'react'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'

import XIcon from '~icons/lucide/x'

import { cn } from '#common/lib/class-name'

import { mergeClassName } from '../_/class-name'

import styles from './dialog.module.css'

const DialogRoot = (props: DialogPrimitive.Root.Props) => <DialogPrimitive.Root {...props} />

const DialogTrigger = (props: DialogPrimitive.Trigger.Props) => (
  <DialogPrimitive.Trigger {...props} />
)

export type DialogContentProps = DialogPrimitive.Popup.Props

const DialogContent = ({ className, children, ...props }: DialogContentProps) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Backdrop className={styles.overlay} />
    <DialogPrimitive.Viewport className={styles.viewport}>
      <DialogPrimitive.Popup {...props} className={mergeClassName(styles.popup, className)}>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Viewport>
  </DialogPrimitive.Portal>
)

type DialogHeaderProps = ComponentProps<'div'>

const DialogHeader = ({ className, ...props }: DialogHeaderProps) => (
  <div {...props} className={cn(styles.header, className)} />
)

type DialogHeadingProps = ComponentProps<'div'>

const DialogHeading = ({ className, ...props }: DialogHeadingProps) => (
  <div {...props} className={cn(styles.heading, className)} />
)

const DialogTitle = ({ className, ...props }: DialogPrimitive.Title.Props) => (
  <DialogPrimitive.Title {...props} className={mergeClassName(styles.title, className)} />
)

const DialogDescription = ({ className, ...props }: DialogPrimitive.Description.Props) => (
  <DialogPrimitive.Description
    {...props}
    className={mergeClassName(styles.description, className)}
  />
)

const DialogClose = ({ className, children, ...props }: DialogPrimitive.Close.Props) => (
  <DialogPrimitive.Close
    aria-label="Close dialog"
    {...props}
    className={mergeClassName(styles.close, className)}
  >
    {children ?? <XIcon />}
  </DialogPrimitive.Close>
)

type DialogFooterProps = ComponentProps<'div'>

const DialogFooter = ({ className, ...props }: DialogFooterProps) => (
  <div {...props} className={cn(styles.footer, className)} />
)

export const Dialog = {
  Root: DialogRoot,
  Trigger: DialogTrigger,
  Content: DialogContent,
  Header: DialogHeader,
  Heading: DialogHeading,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose,
  Footer: DialogFooter,
}
