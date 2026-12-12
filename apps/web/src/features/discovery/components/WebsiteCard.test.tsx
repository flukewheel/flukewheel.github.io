import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { WebsiteSummary } from '../../../lib/types'
import { WebsiteCard } from './WebsiteCard'
import { pizzaFallbackFor } from './pizzaFallback'

const website: WebsiteSummary = {
  id: 'pizza-fallback-test',
  title: 'A missing thumbnail',
  description: 'An independent website.',
  originalUrl: 'https://example.org/',
  displayDomain: 'example.org',
  categories: [],
  image: 'linear-gradient(red, blue)',
  addedLabel: 'Recently added',
  thumbnailUrl: null,
}

describe('website card thumbnails', () => {
  it('uses a local pizza photo only when a site has no thumbnail', () => {
    const { container } = render(<MemoryRouter><WebsiteCard website={website} /></MemoryRouter>)
    expect(container.querySelector('.website-card__art img')).toHaveAttribute('src', pizzaFallbackFor(website.id).url)
    expect(container.querySelector('.website-card__pizza-label')).toHaveTextContent('no thumbnail, so pizza')
    expect(container.querySelector('.website-card__pizza-label')).toHaveStyle({ color: pizzaFallbackFor(website.id).textColor })
  })

  it('uses a stored thumbnail first and a local pizza photo if it fails', () => {
    const { container } = render(<MemoryRouter><WebsiteCard website={{ ...website, thumbnailUrl: '/missing.jpg' }} /></MemoryRouter>)
    const image = container.querySelector('.website-card__art img')
    expect(image).toHaveAttribute('src', '/missing.jpg')
    expect(container.querySelector('.website-card__pizza-label')).not.toBeInTheDocument()
    fireEvent.error(image!)
    expect(container.querySelector('.website-card__art img')).toHaveAttribute('src', pizzaFallbackFor(website.id).url)
    expect(container.querySelector('.website-card__pizza-label')).toHaveTextContent('no thumbnail, so pizza')
  })

  it('assigns all twenty photos distinct saturated text colours', () => {
    const choices = new Map(Array.from({ length: 200 }, (_, index) => {
      const pizza = pizzaFallbackFor(`20000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`)
      return [pizza.url, pizza.textColor]
    }))
    expect(choices.size).toBe(20)
    expect(new Set(choices.values()).size).toBe(20)
    for (const choice of choices.keys()) expect(choice).toMatch(/^\/pizza-fallback\/(?:0[1-9]|1[0-9]|20)\.jpg$/)
  })
})
