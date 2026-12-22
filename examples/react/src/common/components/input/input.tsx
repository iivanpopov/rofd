import { Input as InputPrimitive } from '@base-ui/react/input'

import { mergeClassName } from '../_/class-name'

import styles from './input.module.css'

export interface InputProps extends InputPrimitive.Props {
  isInvalid?: boolean
}

export const Input = ({ isInvalid = false, className, ...props }: InputProps) => (
  <InputPrimitive
    {...props}
    aria-invalid={isInvalid || undefined}
    data-invalid={isInvalid ? '' : undefined}
    className={mergeClassName(styles.root, className)}
  />
)
