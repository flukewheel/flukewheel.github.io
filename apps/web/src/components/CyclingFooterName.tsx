import { useEffect } from 'react'

const footerFonts = [
  'Footer Bitcount',
  'Footer Hibur',
  'Footer Mouse Memoirs',
  'Footer Playfair',
  'Footer Rock Salt',
  'Footer Special Elite',
] as const

export function CyclingFooterName() {
  useEffect(() => {
    if (document.fonts?.load) {
      void Promise.allSettled(footerFonts.map((font) => document.fonts.load(`1em "${font}"`)))
    }
  }, [])

  return <span className="site-footer__name">Shaun Schwegler</span>
}
