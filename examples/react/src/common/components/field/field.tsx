import { Field as FieldPrimitive } from '@base-ui/react/field'

import { mergeClassName } from '../_/class-name'

import styles from './field.module.css'

export type FieldRootProps = FieldPrimitive.Root.Props

const FieldRoot = ({ className, ...props }: FieldRootProps) => (
  <FieldPrimitive.Root {...props} className={mergeClassName(styles.root, className)} />
)

export type FieldLabelProps = FieldPrimitive.Label.Props

const FieldLabel = ({ className, ...props }: FieldLabelProps) => (
  <FieldPrimitive.Label {...props} className={mergeClassName(styles.label, className)} />
)

export type FieldErrorProps = FieldPrimitive.Error.Props

const FieldError = ({ className, children, match, ...props }: FieldErrorProps) => {
  if (!children) return null
  return (
    <FieldPrimitive.Error
      {...props}
      match={match ?? true}
      className={mergeClassName(styles.error, className)}
    >
      {children}
    </FieldPrimitive.Error>
  )
}

export const Field = {
  Root: FieldRoot,
  Label: FieldLabel,
  Error: FieldError,
}
