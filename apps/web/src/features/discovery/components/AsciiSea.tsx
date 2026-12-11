import { useEffect, useRef } from 'react'

const glyphs = [' ', '.', '·', '-', '~', '=', '*', '#']
const frameInterval = 1000 / 18

export function AsciiSea() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (import.meta.env.MODE === 'test') return
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: false })
    if (!canvas || !context) return

    const section = canvas.parentElement
    if (!section) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let animationFrame = 0
    let lastFrame = -Infinity

    function resize() {
      const bounds = section!.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, 2)
      width = bounds.width
      height = bounds.height
      canvas!.width = Math.max(1, Math.round(width * scale))
      canvas!.height = Math.max(1, Math.round(height * scale))
      context!.setTransform(scale, 0, 0, scale, 0, 0)
      draw(0)
    }

    function draw(time: number) {
      if (!context || !width || !height) return
      const cellWidth = 10
      const cellHeight = 15
      const columns = Math.ceil(width / cellWidth)
      const rows = Math.ceil(height / cellHeight)
      const drift = time * 0.0005

      context.fillStyle = '#000'
      context.fillRect(0, 0, width, height)
      context.font = '13px "Space Mono Local", monospace'
      context.textBaseline = 'middle'

      for (let row = 0; row < rows; row++) {
        const depth = row / Math.max(1, rows - 1)
        for (let column = 0; column < columns; column++) {
          const x = column * cellWidth
          const y = row * cellHeight
          const current = Math.sin(row * 0.43 + column * 0.025) * 0.65
            + Math.sin(row * 0.17 - column * 0.041) * 0.35
          const swell = Math.sin(column * 0.16 + row * 0.48 - drift * 4 * (0.55 + current))
          const ripple = Math.sin(column * 0.47 - row * 0.94 + drift * 7 * (0.7 - current * 0.35))
          const crossWave = Math.sin(column * 0.075 + row * 0.8 + drift * 3 * (0.8 + current * 0.2))
          const value = swell * 0.86 + ripple * 0.25 + crossWave * 0.18 + depth * 0.42
          const index = Math.max(0, Math.min(glyphs.length - 1, Math.floor((value + 0.6) * 4)))
          context.fillStyle = '#fff'
          context.fillText(glyphs[index], x, y)
        }
      }
    }

    function animate(time: number) {
      if (time - lastFrame >= frameInterval && !document.hidden) {
        draw(time)
        lastFrame = time
      }
      if (!motion.matches) animationFrame = window.requestAnimationFrame(animate)
    }

    const observer = new ResizeObserver(resize)
    observer.observe(section)
    resize()
    if (!motion.matches) animationFrame = window.requestAnimationFrame(animate)

    function onMotionChange() {
      window.cancelAnimationFrame(animationFrame)
      draw(0)
      if (!motion.matches) animationFrame = window.requestAnimationFrame(animate)
    }
    motion.addEventListener('change', onMotionChange)

    return () => {
      window.cancelAnimationFrame(animationFrame)
      observer.disconnect()
      motion.removeEventListener('change', onMotionChange)
    }
  }, [])

  return <canvas aria-hidden="true" className="spin-section__sea" ref={canvasRef} />
}
