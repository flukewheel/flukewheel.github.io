import { describe, expect, it } from 'vitest'
import { nextFrame, type Frame } from './TypedWelcomeHeading'

describe('typed welcome headline', () => {
  it('types and erases every phrase in order, then starts again', () => {
    const expected = [
      'internet as an art.',
      'internet as exploration.',
      'internet as nostalgia.',
      'internet with serendipity.',
      'internet at its edges.',
      'internet of the artisans.',
      'internet like a forager.',
      'internet for the inquisitive.',
    ]
    let frame: Frame = { phrase: 0, length: 0, phase: 'typing' }

    for (const [index, phrase] of expected.entries()) {
      expect(frame).toEqual({ phrase: index, length: 0, phase: 'typing' })
      for (let length = 1; length <= phrase.length; length++) {
        frame = nextFrame(frame)
        expect(frame.length).toBe(length)
      }
      expect(frame).toEqual({ phrase: index, length: phrase.length, phase: 'holding' })
      frame = nextFrame(frame)
      expect(frame.phase).toBe('deleting')
      for (let length = phrase.length - 1; length >= 0; length--) {
        frame = nextFrame(frame)
        expect(frame.length).toBe(length)
      }
      expect(frame.phase).toBe('between')
      frame = nextFrame(frame)
    }
    expect(frame).toEqual({ phrase: 0, length: 0, phase: 'typing' })
  })
})
