import type { ComponentProps } from "react"
import { createContext, use } from "react"

import StarIcon from "~icons/lucide/star"

import type { Product } from "#gen/api/types"
import { Badge } from "#common/components/badge"
import { cn } from "#common/lib/class-name"
import { formatSlugLabel } from "#common/lib/format"

import { formatPrice, formatRating } from "../../lib/format"

import styles from "./product-card.module.css"

const ProductCardContext = createContext<Product | null>(null)

const useProductCard = () => {
  const product = use(ProductCardContext)
  if (!product) {
    throw new Error("ProductCard compound components must be used within ProductCard.Root")
  }
  return product
}

export interface ProductCardRootProps extends ComponentProps<"article"> {
  product: Product
}

const ProductCardRoot = ({ product, className, children, ...props }: ProductCardRootProps) => (
  <ProductCardContext value={product}>
    <article {...props} className={cn(styles.root, className)}>
      {children}
    </article>
  </ProductCardContext>
)

type ProductCardMediaProps = ComponentProps<"div">

const ProductCardMedia = ({ className, ...props }: ProductCardMediaProps) => {
  const product = useProductCard()
  const discount = product.discountPercentage ?? 0

  return (
    <div {...props} className={cn(styles.media, className)}>
      <img
        src={product.thumbnail ?? ""}
        alt={product.title ?? ""}
        loading="lazy"
        className={styles.artwork}
      />
      {discount >= 10 && (
        <Badge tone="accent" className={styles.badge}>
          -{Math.round(discount)}%
        </Badge>
      )}
    </div>
  )
}

type ProductCardBodyProps = ComponentProps<"div">

const ProductCardBody = ({ className, ...props }: ProductCardBodyProps) => (
  <div {...props} className={cn(styles.body, className)} />
)

type ProductCardMetaProps = ComponentProps<"div">

const ProductCardMeta = ({ className, ...props }: ProductCardMetaProps) => {
  const product = useProductCard()

  return (
    <div {...props} className={cn(styles.meta, className)}>
      <Badge tone="neutral">{formatSlugLabel(product.category ?? "")}</Badge>
      <span className={styles.caption}>
        <StarIcon />
        {formatRating(product.rating ?? 0)}
      </span>
    </div>
  )
}

type ProductCardTitleProps = ComponentProps<"h3">

const ProductCardTitle = ({ className, children, ...props }: ProductCardTitleProps) => {
  const product = useProductCard()

  return (
    <h3 {...props} className={cn(styles.title, className)}>
      {children ?? product.title}
    </h3>
  )
}

type ProductCardDescriptionProps = ComponentProps<"p">

const ProductCardDescription = ({ className, children, ...props }: ProductCardDescriptionProps) => {
  const product = useProductCard()

  return (
    <p {...props} className={cn(styles.description, className)}>
      {children ?? product.description}
    </p>
  )
}

type ProductCardFooterProps = ComponentProps<"div">

const ProductCardFooter = ({ className, ...props }: ProductCardFooterProps) => (
  <div {...props} className={cn(styles.footer, className)} />
)

type ProductCardPriceProps = ComponentProps<"span">

const ProductCardPrice = ({ className, children, ...props }: ProductCardPriceProps) => {
  const product = useProductCard()

  return (
    <span {...props} className={cn(styles.price, className)}>
      {children ?? formatPrice(product.price ?? 0)}
    </span>
  )
}

type ProductCardActionsProps = ComponentProps<"div">

const ProductCardActions = ({ className, ...props }: ProductCardActionsProps) => (
  <div {...props} className={cn(styles.actions, className)} />
)

export const ProductCard = {
  Root: ProductCardRoot,
  Media: ProductCardMedia,
  Body: ProductCardBody,
  Meta: ProductCardMeta,
  Title: ProductCardTitle,
  Description: ProductCardDescription,
  Footer: ProductCardFooter,
  Price: ProductCardPrice,
  Actions: ProductCardActions,
}
