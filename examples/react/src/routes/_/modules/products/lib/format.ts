import { createCurrencyFormatter } from "#common/lib/number"

export const formatPrice = createCurrencyFormatter("USD", "en-US")

export const formatRating = (rating: number) => rating.toFixed(1)
