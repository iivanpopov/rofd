import { Select as SelectPrimitive } from '@base-ui/react/select'

import CheckIcon from '~icons/lucide/check'
import ChevronDownIcon from '~icons/lucide/chevron-down'

import { mergeClassName } from '../_/class-name'

import styles from './select.module.css'

const SelectTrigger = ({ className, children, ...props }: SelectPrimitive.Trigger.Props) => (
  <SelectPrimitive.Trigger {...props} className={mergeClassName(styles.trigger, className)}>
    {children}
    <SelectPrimitive.Icon className={styles.icon}>
      <ChevronDownIcon />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
)

const SelectValue = ({ className, ...props }: SelectPrimitive.Value.Props) => (
  <SelectPrimitive.Value {...props} className={mergeClassName(styles.value, className)} />
)

const SelectContent = ({ className, children, ...props }: SelectPrimitive.Popup.Props) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Positioner
      side="bottom"
      sideOffset={6}
      alignItemWithTrigger={false}
      className={styles.positioner}
    >
      <SelectPrimitive.Popup {...props} className={mergeClassName(styles.popup, className)}>
        <SelectPrimitive.List className={styles.list}>{children}</SelectPrimitive.List>
      </SelectPrimitive.Popup>
    </SelectPrimitive.Positioner>
  </SelectPrimitive.Portal>
)

const SelectItem = ({ className, children, ...props }: SelectPrimitive.Item.Props) => (
  <SelectPrimitive.Item {...props} className={mergeClassName(styles.item, className)}>
    <SelectPrimitive.ItemText className={styles.label}>{children}</SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator className={styles.indicator}>
      <CheckIcon />
    </SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>
)

export const Select = {
  Root: SelectPrimitive.Root,
  Trigger: SelectTrigger,
  Value: SelectValue,
  Content: SelectContent,
  Item: SelectItem,
}
