import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { WebsiteSummary } from '../../../lib/types'
import { WebsiteCard } from './WebsiteCard'
import { pizzaFallbackUrl } from './pizzaFallback'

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
    expect(container.querySelector('.website-card__art img')).toHaveAttribute('src', pizzaFallbackUrl(website.id))
  })

  it('uses a stored thumbnail first and a local pizza photo if it fails', () => {
    const { container } = render(<MemoryRouter><WebsiteCard website={{ ...website, thumbnailUrl: '/missing.jpg' }} /></MemoryRouter>)
    const image = container.querySelector('.website-card__art img')
    expect(image).toHaveAttribute('src', '/missing.jpg')
    fireEvent.error(image!)
    expect(container.querySelector('.website-card__art img')).toHaveAttribute('src', pizzaFallbackUrl(website.id))
  })

  it('assigns all twenty local photos across different sites', () => {
    const choices = new Set(Array.from({ length: 200 }, (_, index) => pizzaFallbackUrl(`20000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`)))
    expect(choices.size).toBe(20)
    for (const choice of choices) expect(choice).toMatch(/^\/pizza-fallback\/(?:0[1-9]|1[0-9]|20)\.jpg$/)
    const assets = readdirSync(join(process.cwd(), 'public', 'pizza-fallback')).filter((name) => name.endsWith('.jpg'))
    expect(assets).toHaveLength(20)
  })
})
