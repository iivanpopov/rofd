import { useSuspenseQuery } from "@tanstack/react-query"
import { Link } from "@tanstack/react-router"

import { getProductsByCategoryQueryOptions } from "#gen/api/queries"
import { ProductCard } from "#routes/_/modules/products"

import styles from "./related-products.module.css"

interface RelatedProductsProps {
  category: string
  currentProductId: number
}

export const RelatedProducts = ({ category, currentProductId }: RelatedProductsProps) => {
  const relatedQuery = useSuspenseQuery(
    getProductsByCategoryQueryOptions({
      path: { categoryName: category },
      query: { limit: 5 },
    }),
  )

  const items = (relatedQuery.data.products ?? [])
    .filter((product) => product.id !== currentProductId)
    .slice(0, 4)

  if (items.length === 0) return null

  return (
    <section className={styles.root}>
      <h2 className={styles.title}>More in this category</h2>
      <div className={styles.grid}>
        {items.map((product) => (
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
              </ProductCard.Footer>
            </ProductCard.Body>
          </ProductCard.Root>
        ))}
      </div>
    </section>
  )
}
