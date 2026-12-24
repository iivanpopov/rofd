import { useSuspenseQueries } from "@tanstack/react-query"
import { getRouteApi, Link } from "@tanstack/react-router"

import { Button } from "#common/components/button"
import {
  getAllProductsQueryOptions,
  getProductsByCategoryQueryOptions,
  searchProductsQueryOptions,
} from "#gen/api/queries"
import { overlays } from "#routes/_/lib/overlays"
import { ProductCard } from "#routes/_/modules/products"

import { PRODUCT_SORT_VIEW } from "../../constants/product-sort"

import styles from "./catalog-grid.module.css"

const catalogRoute = getRouteApi("/(catalog)/")
const PAGE_SIZE = 12

const getCatalogProductsQueryOptions = (
  search: { q: string; category: string },
  baseQuery: { limit: number; skip: number; sortBy?: string; order?: "asc" | "desc" },
) => {
  if (search.q.length > 0) {
    return searchProductsQueryOptions({ query: { ...baseQuery, q: search.q } })
  }
  if (search.category.length > 0) {
    return getProductsByCategoryQueryOptions({
      path: { categoryName: search.category },
      query: baseQuery,
    })
  }
  return getAllProductsQueryOptions({ query: baseQuery })
}

export const CatalogGrid = () => {
  const search = catalogRoute.useSearch()
  const navigate = catalogRoute.useNavigate()

  const sortConfig = PRODUCT_SORT_VIEW[search.sort]
  const baseQuery = {
    limit: PAGE_SIZE,
    skip: (search.page - 1) * PAGE_SIZE,
    sortBy: sortConfig.sortBy,
    order: sortConfig.order,
  }

  const options = getCatalogProductsQueryOptions(search, baseQuery)
  const [productsQuery] = useSuspenseQueries({ queries: [options] })

  const products = productsQuery.data.products ?? []
  const total = productsQuery.data.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handlePageChange = (nextPage: number) => {
    void navigate({
      search: (previous) => ({ ...previous, page: nextPage }),
    })
  }

  const handleResetFilters = () => {
    void navigate({
      search: () => ({ q: "", category: "", sort: "default", page: 1 }),
    })
  }

  if (products.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.description}>No products match your filters.</p>
        <Button variant="secondary" size="sm" onClick={handleResetFilters}>
          Reset filters
        </Button>
      </div>
    )
  }

  return (
    <div className={styles.root}>
      <div className={styles.grid}>
        {products.map((product) => (
          <ProductCard.Root key={product.id} product={product}>
            <ProductCard.Media />
            <ProductCard.Body>
              <ProductCard.Meta />
              <ProductCard.Title>
                <Link
                  to="/products/$productId"
                  params={{ productId: product.id ?? 0 }}
                  className={styles.link}
                >
                  {product.title}
                </Link>
              </ProductCard.Title>
              <ProductCard.Description />
              <ProductCard.Footer>
                <ProductCard.Price />
                <ProductCard.Actions>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={product.id === undefined}
                    onClick={() => overlays.open("editProduct", { product })}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={product.id === undefined}
                    onClick={() => overlays.open("deleteProduct", { product })}
                  >
                    Delete
                  </Button>
                </ProductCard.Actions>
              </ProductCard.Footer>
            </ProductCard.Body>
          </ProductCard.Root>
        ))}
      </div>

      {totalPages > 1 && (
        <div className={styles.footer}>
          <Button
            size="sm"
            variant="secondary"
            disabled={search.page <= 1}
            onClick={() => handlePageChange(search.page - 1)}
          >
            Previous
          </Button>
          <span className={styles.caption}>
            Page {search.page} of {totalPages} ({total} items)
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={search.page >= totalPages}
            onClick={() => handlePageChange(search.page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
