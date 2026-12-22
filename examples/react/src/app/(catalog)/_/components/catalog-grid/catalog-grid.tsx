import { queryOptions, useSuspenseQuery } from '@tanstack/react-query'
import { getRouteApi, Link } from '@tanstack/react-router'

import type { GetProductsQuery } from '#api/products'

import { getProducts } from '#api/products'
import { getProductsByCategory } from '#api/products/category/$slug'
import { getProductsSearch } from '#api/products/search'
import { overlays } from '#app/_/lib/overlays'
import { Button } from '#common/components/button'
import { ProductCard } from '#modules/products'

import { PRODUCT_SORT_VIEW } from '../../constants/product-sort'

import styles from './catalog-grid.module.css'

const catalogRoute = getRouteApi('/(catalog)/')
const PAGE_SIZE = 12

export const CatalogGrid = () => {
  const search = catalogRoute.useSearch()
  const navigate = catalogRoute.useNavigate()

  const sortConfig = PRODUCT_SORT_VIEW[search.sort]
  const baseQuery: GetProductsQuery = {
    limit: PAGE_SIZE,
    skip: (search.page - 1) * PAGE_SIZE,
    sortBy: sortConfig.sortBy,
    order: sortConfig.order,
  }

  const productsQuery = useSuspenseQuery(
    queryOptions({
      queryKey: ['products', 'catalog', search] as const,
      queryFn: ({ signal }) => {
        if (search.q.length > 0) {
          return getProductsSearch({ query: { ...baseQuery, q: search.q }, options: { signal } })
        }
        if (search.category.length > 0) {
          return getProductsByCategory({
            path: { slug: search.category },
            query: baseQuery,
            options: { signal },
          })
        }
        return getProducts({ query: baseQuery, options: { signal } })
      },
    }),
  )

  const { products, total } = productsQuery.data
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  const handlePageChange = (nextPage: number) => {
    void navigate({
      search: (previous) => ({ ...previous, page: nextPage }),
    })
  }

  const handleResetFilters = () => {
    void navigate({
      search: () => ({ q: '', category: '', sort: 'default', page: 1 }),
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
                  params={{ productId: product.id }}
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
                    onClick={() => overlays.open('editProduct', { product })}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => overlays.open('deleteProduct', { product })}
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
