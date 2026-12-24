export const formatSlugLabel = (slug: string) =>
  slug
    .split("-")
    .map((part) => (part.length > 0 ? `${part.charAt(0).toUpperCase()}${part.slice(1)}` : ""))
    .join(" ")
