const pizzaCount = 20

// Stable pseudo-random assignment keeps the same site from changing photos on rerender.
export function pizzaFallbackUrl(websiteId: string) {
  let hash = 2166136261
  for (const character of websiteId) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0
  const photo = String(hash % pizzaCount + 1).padStart(2, '0')
  return `${import.meta.env.BASE_URL}pizza-fallback/${photo}.jpg`
}
