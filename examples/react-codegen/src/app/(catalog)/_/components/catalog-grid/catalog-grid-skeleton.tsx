import { Skeleton } from '#common/components/skeleton'

import styles from './catalog-grid.module.css'

const SKELETON_COUNT = 8

export const CatalogGridSkeleton = () => (
  <div className={styles.grid}>
    {Array.from({ length: SKELETON_COUNT }, (_item, i) => (
      <div key={i} className={styles.card}>
        <Skeleton height={180} />
        <Skeleton width="70%" height={20} />
        <Skeleton width="100%" height={14} />
        <Skeleton width="40%" height={22} />
      </div>
    ))}
  </div>
)
