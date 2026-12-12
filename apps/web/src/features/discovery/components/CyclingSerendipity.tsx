import { useEffect, useState } from 'react'

export const serendipityFonts = [
  'Serendipity Bitcount',
  'Serendipity Hibur',
  'Serendipity Mouse Memoirs',
  'Serendipity Playfair',
  'Serendipity Rock Salt',
  'Serendipity Special Elite',
] as const

export function CyclingSerendipity() {
  const [fontIndex, setFontIndex] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

  useEffect(() => {
    if (!window.matchMedia) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduceMotion(preference.matches)
    preference.addEventListener('change', onChange)
    return () => preference.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduceMotion) return
    let active = true
    let timer: number | undefined
    const start = () => {
      if (!active) return
      timer = window.setInterval(() => {
        if (!document.hidden) setFontIndex((index) => (index + 1) % serendipityFonts.length)
      }, 1350)
    }
    if (document.fonts?.load) {
      void Promise.allSettled(serendipityFonts.map((font) => document.fonts.load(`1em "${font}"`))).then(start)
    } else start()
    return () => { active = false; if (timer !== undefined) window.clearInterval(timer) }
  }, [reduceMotion])

  return <span className="welcome-section__serendipity" style={{ fontFamily: `"${serendipityFonts[fontIndex]}", monospace` }}>serendipity</span>
}
