import { useSuspenseQuery } from "@tanstack/react-query"
import { getRouteApi } from "@tanstack/react-router"

import { Tabs } from "#common/components/tabs"
import { getProductCategoriesQueryOptions } from "#gen/api/queries"

const catalogRoute = getRouteApi("/(catalog)/")
const VISIBLE_CATEGORY_COUNT = 10

export const CatalogCategories = () => {
  const search = catalogRoute.useSearch()
  const navigate = catalogRoute.useNavigate()

  const categoriesQuery = useSuspenseQuery(getProductCategoriesQueryOptions())
  const categories = categoriesQuery.data
    .filter((category) => !!category.slug && !!category.name)
    .slice(0, VISIBLE_CATEGORY_COUNT)

  const handleCategoryChange = (nextValue: string) => {
    void navigate({
      search: (previous) => ({
        ...previous,
        category: nextValue,
        q: "",
        page: 1,
      }),
    })
  }

  return (
    <Tabs.Root value={search.category} onValueChange={handleCategoryChange}>
      <Tabs.List aria-label="Product categories">
        <Tabs.Tab value="">All</Tabs.Tab>
        {categories.map((category) => (
          <Tabs.Tab key={category.slug} value={category.slug ?? ""}>
            {category.name}
          </Tabs.Tab>
        ))}
      </Tabs.List>
    </Tabs.Root>
  )
}
