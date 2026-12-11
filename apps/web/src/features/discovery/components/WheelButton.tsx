import { useEffect, useRef } from 'react'

interface WheelButtonProps {
  busy: boolean
  onWheel: () => void
  label?: string
  anger?: { level: number; trigger: number; reacting: boolean }
  onAngerComplete?: (trigger: number) => void
}

const idleRpm = 5
const burstRpm = 135
const burstDuration = 1500

const angerColors = ['#ee5555', '#c82929', '#a91313', '#870909', '#680303', '#5c0202', '#510202', '#470101', '#3e0101', '#350101', '#2c0000', '#240000']

export function WheelButton({ busy, onWheel, label = 'Wheel', anger, onAngerComplete }: WheelButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const angerRef = useRef<HTMLSpanElement>(null)
  const burstStart = useRef<number | null>(null)

  useEffect(() => {
    const button = buttonRef.current
    const image = imageRef.current
    const overlay = angerRef.current
    if (!anger?.trigger || !button || !image || !overlay) return

    const level = Math.min(anger.level, 12)
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    const ramp = reducedMotion ? 100 : 700 + level * 100
    const hold = 1000
    const fade = reducedMotion ? 300 : 900 + level * 80
    const duration = ramp + hold + fade
    const darkRed = angerColors[level - 1]
    const section = button.closest('.spin-section') as HTMLElement | null
    const sectionWidth = section?.clientWidth ?? button.offsetWidth
    const growth = (level / 12) ** 2
    const scale = reducedMotion ? 1 : 1 + (sectionWidth / button.offsetWidth - 1) * growth
    const centerShift = reducedMotion ? 0 : (sectionWidth / 2 - button.offsetLeft - button.offsetWidth / 2) * growth
    const shake = reducedMotion ? 0 : 1.5 + level * 2
    const redGlow = `0 0 ${(14 + level * 4) / scale}px rgb(255 50 50 / 0.9), 0 0 ${(50 + level * 7) / scale}px rgb(190 0 0 / 0.55), 0 0 ${(80 + level * 9) / scale}px rgb(120 0 0 / 0.3)`

    button.style.setProperty('animation-play-state', 'paused')
    button.style.setProperty('box-shadow', 'none', 'important')
    image.style.setProperty('animation-play-state', 'paused')
    image.style.setProperty('filter', level >= 8 ? 'grayscale(1) brightness(0) invert(1)' : 'grayscale(1) brightness(0.2)', 'important')

    const shakeFrames: Keyframe[] = []
    const frameCount = Math.ceil(duration / 80)
    for (let frame = 0; frame <= frameCount; frame++) {
      const elapsed = Math.min(frame * 80, duration)
      const growth = Math.min(elapsed / ramp, 1)
      const release = elapsed > ramp + hold ? Math.max(0, (duration - elapsed) / fade) : 1
      const strength = growth * release
      const x = Math.sin((frame + anger.trigger) * 2.47) * shake * strength
      const y = Math.sin((frame + anger.trigger) * 4.13) * shake * strength
      const tilt = Math.sin((frame + anger.trigger) * 3.29) * level * 1.3 * strength
      shakeFrames.push({ offset: elapsed / duration, transform: `translate(${centerShift * strength + x}px, ${y}px) rotate(${tilt}deg) scale(${1 + (scale - 1) * strength})` })
    }

    const wheelAnimation = button.animate(shakeFrames, { duration, easing: 'linear', id: 'wheel-anger-shake' })
    const redAnimation = overlay.animate([
      { offset: 0, opacity: 1, backgroundColor: '#ff8989', boxShadow: '0 0 1rem rgb(255 120 120 / 0.8)' },
      { offset: ramp / duration, opacity: 1, backgroundColor: darkRed, boxShadow: redGlow },
      { offset: (ramp + hold) / duration, opacity: 1, backgroundColor: darkRed, boxShadow: redGlow },
      { offset: 1, opacity: 0, backgroundColor: '#b8a6a6', boxShadow: '0 0 0 rgb(120 0 0 / 0)' },
    ], { duration, easing: 'linear', id: 'wheel-anger-red' })

    let active = true
    const restore = () => {
      button.style.removeProperty('animation-play-state')
      button.style.removeProperty('box-shadow')
      image.style.removeProperty('animation-play-state')
      image.style.removeProperty('filter')
    }
    void Promise.all([wheelAnimation.finished, redAnimation.finished]).then(() => {
      if (active) {
        restore()
        onAngerComplete?.(anger.trigger)
      }
    }).catch(() => undefined)
    return () => {
      active = false
      wheelAnimation.cancel()
      redAnimation.cancel()
      restore()
    }
  }, [anger?.level, anger?.trigger, onAngerComplete])

  useEffect(() => {
    if (!window.requestAnimationFrame) return
    const motionPreference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame = 0
    let lastTime: number | null = null
    let angle = 0

    function turn(now: number) {
      const elapsed = lastTime === null ? 0 : Math.min(now - lastTime, 50)
      lastTime = now
      const progress = burstStart.current === null ? 1 : (now - burstStart.current) / burstDuration
      const boost = progress >= 0 && progress < 1 ? Math.sin(Math.PI * progress) ** 2 : 0
      const hovered = buttonRef.current?.matches(':hover') ?? false
      const rpm = motionPreference?.matches ? 0 : (hovered ? 0 : idleRpm) + burstRpm * boost
      angle = (angle + rpm * 6 * elapsed / 1000) % 360
      if (imageRef.current) imageRef.current.style.transform = `rotate(${angle}deg)`
      frame = window.requestAnimationFrame(turn)
    }

    frame = window.requestAnimationFrame(turn)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  function handleWheel() {
    burstStart.current = performance.now()
    onWheel()
  }

  return (
    <button
      aria-busy={busy}
      aria-label={label}
      className="wheel-button"
      data-anger-level={anger?.level || undefined}
      data-anger-reacting={anger?.reacting || undefined}
      disabled={busy}
      onClick={handleWheel}
      ref={buttonRef}
      type="button"
    >
      {anger && <span aria-hidden="true" className="wheel-button__anger" ref={angerRef} />}
      <img alt="" className="wheel-button__icon" ref={imageRef} src={`${import.meta.env.BASE_URL}icon.png`} />
    </button>
  )
}
