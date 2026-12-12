import { useEffect, useState } from 'react'

const footerFonts = [
  'Footer Bitcount',
  'Footer Hibur',
  'Footer Mouse Memoirs',
  'Footer Playfair',
  'Footer Rock Salt',
  'Footer Special Elite',
] as const

export function CyclingFooterName() {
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
        if (!document.hidden) setFontIndex((index) => (index + 1) % footerFonts.length)
      }, 1350 / 4)
    }
    if (document.fonts?.load) {
      void Promise.allSettled(footerFonts.map((font) => document.fonts.load(`1em "${font}"`))).then(start)
    } else start()
    return () => { active = false; if (timer !== undefined) window.clearInterval(timer) }
  }, [reduceMotion])

  return <span className="site-footer__name" style={{ fontFamily: `"${footerFonts[fontIndex]}", monospace` }}>Shaun Schwegler</span>
}
