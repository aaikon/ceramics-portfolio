import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Piece } from '../../types/piece'
import { WorksGrid } from './WorksGrid'

const piece = (slug: string): Piece => ({
  slug,
  title: `Title ${slug}`,
  year: 2026,
  images: [{ src: `/${slug}.png`, alt: `Alt ${slug}` }],
})

describe('WorksGrid', () => {
  it('shows a message when there are no works', () => {
    render(<WorksGrid pieces={[]} />)
    expect(screen.getByText('Works coming soon.')).toBeInTheDocument()
  })

  it('tiles the works with their alt text', () => {
    render(<WorksGrid pieces={[piece('a'), piece('b')]} />)
    expect(screen.getAllByAltText('Alt a').length).toBeGreaterThan(0)
    expect(screen.getAllByAltText('Alt b').length).toBeGreaterThan(0)
  })

  it('makes each piece a button, kept out of the endless tab order', () => {
    render(<WorksGrid pieces={[piece('a')]} />)
    const button = screen.getAllByRole('button', { name: /Alt a/ })[0]
    expect(button).toHaveAttribute('tabindex', '-1')
  })

  it('lists each work once for screen readers', () => {
    render(<WorksGrid pieces={[piece('a'), piece('b')]} />)
    const list = screen.getByRole('list', { name: 'All works' })
    expect(list.children).toHaveLength(2)
  })

  it('skips works without images', () => {
    render(<WorksGrid pieces={[{ ...piece('a'), images: [] }]} />)
    expect(screen.getByText('Works coming soon.')).toBeInTheDocument()
  })
})
