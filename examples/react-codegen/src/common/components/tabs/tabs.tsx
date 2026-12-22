import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'

import { mergeClassName } from '../_/class-name'

import styles from './tabs.module.css'

const TabsRoot = ({ className, ...props }: TabsPrimitive.Root.Props) => (
  <TabsPrimitive.Root {...props} className={mergeClassName(styles.root, className)} />
)

const TabsList = ({ className, ...props }: TabsPrimitive.List.Props) => (
  <TabsPrimitive.List {...props} className={mergeClassName(styles.list, className)} />
)

const TabsTab = ({ className, ...props }: TabsPrimitive.Tab.Props) => (
  <TabsPrimitive.Tab {...props} className={mergeClassName(styles.tab, className)} />
)

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Tab: TabsTab,
}
