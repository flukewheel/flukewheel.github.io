import { useEffect, useState } from 'react'

export const phrases = [
  'internet as an art.',
  'internet as exploration.',
  'internet as nostalgia.',
  'internet with serendipity.',
  'internet at its edges.',
  'internet of the artisans.',
  'internet like a forager.',
  'internet for the inquisitive.',
]

type Phase = 'typing' | 'holding' | 'deleting' | 'between'
export type Frame = { phrase: number; length: number; phase: Phase }

export function nextFrame(frame: Frame): Frame {
  const phrase = phrases[frame.phrase]
  if (frame.phase === 'typing') {
    const length = frame.length + 1
    return { ...frame, length, phase: length === phrase.length ? 'holding' : 'typing' }
  }
  if (frame.phase === 'holding') return { ...frame, phase: 'deleting' }
  if (frame.phase === 'deleting') {
    const length = frame.length - 1
    return { ...frame, length, phase: length === 0 ? 'between' : 'deleting' }
  }
  return { phrase: (frame.phrase + 1) % phrases.length, length: 0, phase: 'typing' }
}

export function TypedWelcomeHeading() {
  const [frame, setFrame] = useState<Frame>({ phrase: 0, length: 0, phase: 'typing' })
  const [reduceMotion, setReduceMotion] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

  useEffect(() => {
    if (!window.matchMedia) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduceMotion(motion.matches)
    motion.addEventListener('change', onChange)
    return () => motion.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduceMotion || document.hidden) return
    const delay = frame.phase === 'typing' ? 85 : frame.phase === 'deleting' ? 45 : frame.phase === 'holding' ? 2800 : 300
    const timer = window.setTimeout(() => setFrame(nextFrame), delay)
    return () => window.clearTimeout(timer)
  }, [frame, reduceMotion])

  useEffect(() => {
    const onVisibilityChange = () => {
      if (!document.hidden) setFrame((current) => ({ ...current }))
    }
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  const phrase = phrases[frame.phrase]
  const text = reduceMotion ? phrases[0] : phrase.slice(0, frame.length)
  return <h1 aria-label={reduceMotion ? phrases[0] : phrase} id="welcome-heading">{text}</h1>
}
