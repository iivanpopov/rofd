import type { ChangeEvent } from 'react'

import { getRouteApi } from '@tanstack/react-router'
import { useState } from 'react'

import { Input } from '#common/components/input'
import { Select } from '#common/components/select'
import { useDebounceCallback } from '#common/hooks/use-debounce-callback'

import { PRODUCT_SORT_VIEW, ProductSort } from '../../constants/product-sort'

import styles from './catalog-toolbar.module.css'

const catalogRoute = getRouteApi('/(catalog)/')
const SORT_OPTIONS = Object.values(ProductSort)

export const CatalogToolbar = () => {
  const search = catalogRoute.useSearch()
  const navigate = catalogRoute.useNavigate()

  const [draft, setDraft] = useState<{ base: string; value: string } | null>(null)

  const debouncedSearch = useDebounceCallback((trimmedQuery: string) => {
    if (trimmedQuery === search.q) return
    void navigate({
      search: (previous) => ({
        ...previous,
        q: trimmedQuery,
        category: trimmedQuery.length > 0 ? '' : previous.category,
        page: 1,
      }),
    })
  }, 300)

  const queryInput = draft && draft.base === search.q ? draft.value : search.q

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value
    setDraft({ base: search.q, value: nextValue })
    debouncedSearch(nextValue.trim())
  }

  const handleSortChange = (nextSort: ProductSort | null) => {
    if (!nextSort) return
    void navigate({
      search: (previous) => ({ ...previous, sort: nextSort, page: 1 }),
    })
  }

  return (
    <section aria-label="Catalog search and sorting" className={styles.root}>
      <Input
        type="search"
        value={queryInput}
        onChange={handleSearchChange}
        placeholder="Search products..."
        aria-label="Search products"
        className={styles.search}
      />

      <Select.Root value={search.sort} onValueChange={handleSortChange}>
        <Select.Trigger aria-label="Sort products">
          <Select.Value>{PRODUCT_SORT_VIEW[search.sort].label}</Select.Value>
        </Select.Trigger>
        <Select.Content>
          {SORT_OPTIONS.map((sortValue) => (
            <Select.Item key={sortValue} value={sortValue}>
              {PRODUCT_SORT_VIEW[sortValue].label}
            </Select.Item>
          ))}
        </Select.Content>
      </Select.Root>
    </section>
  )
}
