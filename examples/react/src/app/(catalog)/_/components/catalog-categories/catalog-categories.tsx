import { useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'

import { productCategoriesQueryOptions } from '#api/products/categories'
import { Tabs } from '#common/components/tabs'

const catalogRoute = getRouteApi('/(catalog)/')
const VISIBLE_CATEGORY_COUNT = 10

export const CatalogCategories = () => {
  const search = catalogRoute.useSearch()
  const navigate = catalogRoute.useNavigate()

  const categoriesQuery = useSuspenseQuery(productCategoriesQueryOptions())
  const categories = categoriesQuery.data.slice(0, VISIBLE_CATEGORY_COUNT)

  const handleCategoryChange = (nextValue: string) => {
    void navigate({
      search: (previous) => ({
        ...previous,
        category: nextValue,
        q: '',
        page: 1,
      }),
    })
  }

  return (
    <Tabs.Root value={search.category} onValueChange={handleCategoryChange}>
      <Tabs.List aria-label="Product categories">
        <Tabs.Tab value="">All</Tabs.Tab>
        {categories.map((category) => (
          <Tabs.Tab key={category.slug} value={category.slug}>
            {category.name}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  )
}
