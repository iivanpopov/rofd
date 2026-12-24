import { Skeleton } from "#common/components/skeleton"

import styles from "./catalog-categories.module.css"

const SKELETON_ITEMS = [80, 96, 72, 110, 88, 104, 78]

export const CatalogCategoriesSkeleton = () => (
  <div className={styles.root}>
    {SKELETON_ITEMS.map((width) => (
      <Skeleton key={width} width={width} height={32} className={styles.skeleton} />
    ))}
  </div>
)
