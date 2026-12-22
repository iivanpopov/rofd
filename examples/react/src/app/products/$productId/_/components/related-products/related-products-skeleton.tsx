import { Skeleton } from "#common/components/skeleton"

import styles from "./related-products.module.css"

const PLACEHOLDERS = [0, 1, 2, 3]

export const RelatedProductsSkeleton = () => (
  <section aria-busy="true" className={styles.root}>
    <Skeleton width={180} height={22} />
    <div className={styles.grid}>
      {PLACEHOLDERS.map((placeholder) => (
        <div key={placeholder} className={styles.placeholder}>
          <Skeleton height={160} />
          <Skeleton width="75%" height={18} />
          <Skeleton width="45%" height={18} />
        </div>
      ))}
    </div>
  </section>
)
