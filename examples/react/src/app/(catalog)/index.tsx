import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { Suspense } from 'react'
import * as v from 'valibot'

import { CatalogCategories, CatalogCategoriesSkeleton } from './_/components/catalog-categories'
import { CatalogGrid, CatalogGridSkeleton } from './_/components/catalog-grid'
import { CatalogToolbar } from './_/components/catalog-toolbar'
import { ProductSort } from './_/constants/product-sort'

import styles from './index.module.css'

const DEFAULT_CATALOG_SEARCH = {
  q: '',
  category: '',
  sort: ProductSort.DEFAULT,
  page: 1,
}

const catalogSearchSchema = v.object({
  q: v.optional(v.fallback(v.string(), DEFAULT_CATALOG_SEARCH.q), DEFAULT_CATALOG_SEARCH.q),
  category: v.optional(
    v.fallback(v.string(), DEFAULT_CATALOG_SEARCH.category),
    DEFAULT_CATALOG_SEARCH.category,
  ),
  sort: v.optional(
    v.fallback(v.picklist(Object.values(ProductSort)), DEFAULT_CATALOG_SEARCH.sort),
    DEFAULT_CATALOG_SEARCH.sort,
  ),
  page: v.optional(
    v.fallback(v.pipe(v.number(), v.integer(), v.minValue(1)), DEFAULT_CATALOG_SEARCH.page),
    DEFAULT_CATALOG_SEARCH.page,
  ),
})

const CatalogPage = () => (
  <div className={styles.root}>
    <header className={styles.header}>
      <div className={styles.heading}>
        <h1 className={styles.title}>Catalog</h1>
      </div>
    </header>

    <CatalogToolbar />

    <Suspense fallback={<CatalogCategoriesSkeleton />}>
      <CatalogCategories />
    </Suspense>

    <Suspense fallback={<CatalogGridSkeleton />}>
      <CatalogGrid />
    </Suspense>
  </div>
)

export const Route = createFileRoute('/(catalog)/')({
  validateSearch: catalogSearchSchema,
  search: {
    middlewares: [stripSearchParams(DEFAULT_CATALOG_SEARCH)],
  },
  component: CatalogPage,
})
