import { Button as ButtonPrimitive } from '@base-ui/react/button'

import { mergeClassName } from '../_/class-name'

import styles from './button.module.css'

export interface ButtonProps extends ButtonPrimitive.Props {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  isLoading?: boolean
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className,
  ...props
}: ButtonProps) => (
  <ButtonPrimitive
    {...props}
    disabled={disabled || isLoading}
    data-variant={variant}
    data-size={size}
    data-loading={isLoading ? '' : undefined}
    className={mergeClassName(styles.root, className)}
  />
)
