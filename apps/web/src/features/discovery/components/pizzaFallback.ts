const pizzaTextColors = [
  '#ff2020', '#ff5000', '#ff8000', '#ffb000', '#ffe000',
  '#bfff00', '#80f000', '#20df00', '#00d940', '#00e080',
  '#00d6b8', '#00c8ff', '#008cff', '#0055ff', '#3825ff',
  '#6d20ff', '#a000ff', '#d000f0', '#ff00b8', '#ff005e',
] as const

// Stable pseudo-random assignment keeps the same site from changing photos on rerender.
export function pizzaFallbackFor(websiteId: string) {
  let hash = 2166136261
  for (const character of websiteId) hash = Math.imul(hash ^ character.charCodeAt(0), 16777619) >>> 0
  const index = hash % pizzaTextColors.length
  const photo = String(index + 1).padStart(2, '0')
  return {
    url: `${import.meta.env.BASE_URL}pizza-fallback/${photo}.jpg`,
    textColor: pizzaTextColors[index],
    labelPosition: index % 2 === 0 ? 'top-left' : 'bottom-right',
  }
}
