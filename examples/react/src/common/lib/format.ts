const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

export const formatPrice = (price: number) => usdFormatter.format(price)

export const formatRating = (rating: number) => rating.toFixed(1)

export const formatSlugLabel = (slug: string) =>
  slug
    .split('-')
    .map((part) => (part.length > 0 ? `${part[0]!.toUpperCase()}${part.slice(1)}` : ''))
    .join(' ')
