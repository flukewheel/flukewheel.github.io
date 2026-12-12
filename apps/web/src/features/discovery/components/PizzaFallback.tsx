interface PizzaFallbackProps {
  websiteId: string
}

const tabletops = ['#163c46', '#53322c', '#3b3058', '#294537', '#554522']
const toppingColors = ['#a52822', '#d7422d', '#244f2b', '#f7e4af', '#322925']

function randomFor(value: string) {
  let seed = 2166136261
  for (const character of value) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619) >>> 0
  const variant = seed % tabletops.length
  return {
    variant,
    next: () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    },
  }
}

export function PizzaFallback({ websiteId }: PizzaFallbackProps) {
  const { variant, next } = randomFor(websiteId)
  const toppings = Array.from({ length: 35 }, (_, index) => {
    const angle = next() * Math.PI * 2
    const distance = Math.sqrt(next()) * 151
    const x = 320 + Math.cos(angle) * distance
    const y = 174 + Math.sin(angle) * distance
    const radius = 7 + next() * 11
    const kind = (index + variant) % toppingColors.length
    const rotation = next() * 180
    if (kind === 2) return <ellipse cx={x} cy={y} fill={toppingColors[kind]} key={index} rx={radius * 1.35} ry={radius * 0.48} transform={`rotate(${rotation} ${x} ${y})`} />
    if (kind === 4) return <circle cx={x} cy={y} fill="none" key={index} r={radius * 0.65} stroke={toppingColors[kind]} strokeWidth="5" />
    return <circle cx={x} cy={y} fill={toppingColors[kind]} key={index} opacity={kind === 3 ? 0.85 : 1} r={radius} stroke={kind < 2 ? '#e68b51' : 'none'} strokeWidth="2" />
  })

  return (
    <svg aria-hidden="true" className="website-card__pizza" preserveAspectRatio="xMidYMid slice" viewBox="0 0 640 360">
      <rect fill={tabletops[variant]} height="360" width="640" />
      <path d="M0 69H640M0 282H640" opacity="0.2" stroke="#fff1c3" strokeWidth="3" />
      <ellipse cx="326" cy="192" fill="#11150f" opacity="0.55" rx="207" ry="194" />
      <circle cx="320" cy="174" fill="#a95828" r="194" stroke="#e4a35d" strokeWidth="13" />
      <circle cx="320" cy="174" fill="#d94328" r="177" />
      <circle cx="320" cy="174" fill="#f2c655" r="165" stroke="#f8dc8d" strokeWidth="8" />
      <path d="M320 174 208 31M320 174 430 31M320 174 498 144M320 174 465 301M320 174 175 301M320 174 142 144" fill="none" opacity="0.22" stroke="#a95828" strokeWidth="3" />
      {toppings}
      <circle cx="320" cy="174" fill="none" opacity="0.35" r="183" stroke="#fff1bd" strokeWidth="3" />
    </svg>
  )
}
