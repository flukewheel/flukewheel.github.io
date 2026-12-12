import { fireEvent, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import type { WebsiteSummary } from '../../../lib/types'
import { WebsiteCard } from './WebsiteCard'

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
  it('shows pizza art when a site has no thumbnail', () => {
    const { container } = render(<MemoryRouter><WebsiteCard website={website} /></MemoryRouter>)
    expect(container.querySelector('.website-card__pizza')).toBeInTheDocument()
    expect(container.querySelector('.website-card__art img')).not.toBeInTheDocument()
  })

  it('uses pizza art if a stored thumbnail fails to load', () => {
    const { container } = render(<MemoryRouter><WebsiteCard website={{ ...website, thumbnailUrl: '/missing.jpg' }} /></MemoryRouter>)
    const image = container.querySelector('.website-card__art img')
    expect(image).toBeInTheDocument()
    fireEvent.error(image!)
    expect(container.querySelector('.website-card__pizza')).toBeInTheDocument()
    expect(container.querySelector('.website-card__art img')).not.toBeInTheDocument()
  })
})
