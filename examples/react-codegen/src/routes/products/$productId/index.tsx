import { getApiErrorStatus } from "@iivanpopov/kubb/client"
import { useSuspenseQuery } from "@tanstack/react-query"
import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router"
import { Suspense } from "react"
import * as v from "valibot"

import ArrowLeftIcon from "~icons/lucide/arrow-left"
import StarIcon from "~icons/lucide/star"

import { Badge } from "#common/components/badge"
import { Button } from "#common/components/button"
import { Skeleton } from "#common/components/skeleton"
import { formatSlugLabel } from "#common/lib/format"
import { toResult } from "#common/lib/result"
import { createRouteParams } from "#common/lib/route-params"
import { getProductByIdQueryOptions } from "#gen/api/queries"
import { overlays } from "#routes/_/lib/overlays"
import { formatPrice, formatRating } from "#routes/_/modules/products"

import { RelatedProducts, RelatedProductsSkeleton } from "./_/components/related-products"

import styles from "./index.module.css"

const productParamsSchema = v.object({
  productId: v.pipe(v.string(), v.digits(), v.toNumber(), v.minValue(1)),
})

const ProductDetailPending = () => (
  <div className={styles.root}>
    <Skeleton width={120} height={20} />
    <div className={styles.panel}>
      <Skeleton height={320} />
      <div className={styles.content}>
        <Skeleton width="60%" height={28} />
        <Skeleton width="100%" height={60} />
        <Skeleton width={120} height={32} />
      </div>
    </div>
  </div>
)

const ProductNotFound = () => (
  <div className={styles.empty}>
    <h1>Product not found</h1>
    <p className={styles.description}>This product could not be found.</p>
    <Link to="/" className={styles.back}>
      <ArrowLeftIcon />
      Back to catalog
    </Link>
  </div>
)

const ProductDetailPage = () => {
  const params = Route.useParams()
  const navigate = useNavigate()

  const productQuery = useSuspenseQuery(
    getProductByIdQueryOptions({ path: { id: params.productId } }),
  )
  const product = productQuery.data
  const stock = product.stock ?? 0
  const primaryImage = product.images?.[0] ?? product.thumbnail ?? ""

  const handleEdit = () => {
    overlays.open("editProduct", { product })
  }

  const handleDelete = () => {
    overlays.open("deleteProduct", {
      product,
      onDeleted: () => {
        void navigate({ to: "/" })
      },
    })
  }

  return (
    <div className={styles.root}>
      <Link to="/" className={styles.back}>
        <ArrowLeftIcon />
        Back to catalog
      </Link>

      <article className={styles.panel}>
        <div className={styles.media}>
          <img src={primaryImage} alt={product.title ?? ""} className={styles.artwork} />
        </div>

        <div className={styles.content}>
          <div className={styles.meta}>
            <Badge tone="accent">{formatSlugLabel(product.category ?? "")}</Badge>
            {!!product.brand && <Badge tone="neutral">{product.brand}</Badge>}
            <span className={styles.caption}>
              <StarIcon />
              {formatRating(product.rating ?? 0)}
            </span>
          </div>

          <h1 className={styles.title}>{product.title}</h1>
          <p className={styles.description}>{product.description}</p>

          <div className={styles.group}>
            <span className={styles.price}>{formatPrice(product.price ?? 0)}</span>
            <Badge tone={stock > 0 ? "success" : "danger"}>
              {product.availabilityStatus ?? `${stock} in stock`}
            </Badge>
          </div>

          <div className={styles.actions}>
            <Button variant="secondary" disabled={product.id === undefined} onClick={handleEdit}>
              Edit product
            </Button>
            <Button variant="danger" disabled={product.id === undefined} onClick={handleDelete}>
              Delete product
            </Button>
          </div>
        </div>
      </article>

      {!!product.reviews && product.reviews.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.subtitle}>Reviews ({product.reviews.length})</h2>
          <div className={styles.list}>
            {product.reviews.map((review) => (
              <div
                key={`${review.reviewerName ?? "reviewer"}-${review.date ?? ""}-${review.comment ?? ""}`}
                className={styles.item}
              >
                <div className={styles.meta}>
                  <strong className={styles.name}>{review.reviewerName}</strong>
                  <span className={styles.caption}>
                    <StarIcon />
                    {formatRating(review.rating ?? 0)}
                  </span>
                </div>
                <p className={styles.description}>{review.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {!!product.category && product.id !== undefined && (
        <Suspense fallback={<RelatedProductsSkeleton />}>
          <RelatedProducts category={product.category} currentProductId={product.id} />
        </Suspense>
      )}
    </div>
  )
}

export const Route = createFileRoute("/products/$productId/")({
  params: createRouteParams(productParamsSchema),
  loader: async ({ context, params }) => {
    const result = await toResult(
      context.queryClient.query({
        ...getProductByIdQueryOptions({ path: { id: params.productId } }),
        staleTime: "static",
      }),
    )
    if (!result.ok) {
      if (getApiErrorStatus(result.error) === 404) throw notFound()
      throw result.error
    }
  },
  pendingComponent: ProductDetailPending,
  notFoundComponent: ProductNotFound,
  component: ProductDetailPage,
})
