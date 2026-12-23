import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CutoutImage } from './CutoutImage'

const frameOf = (alt: string) => screen.getByAltText(alt).parentElement!

describe('CutoutImage', () => {
  it('shows a placeholder until the image loads', () => {
    render(<CutoutImage src="/a.png" alt="Jar" />)
    expect(frameOf('Jar')).toHaveAttribute('data-status', 'loading')
    fireEvent.load(screen.getByAltText('Jar'))
    expect(frameOf('Jar')).toHaveAttribute('data-status', 'loaded')
  })

  it('shows an already-loaded image immediately, without a placeholder', () => {
    const { unmount } = render(<CutoutImage src="/b.png" alt="Bowl" />)
    fireEvent.load(screen.getByAltText('Bowl'))
    unmount()

    render(<CutoutImage src="/b.png" alt="Bowl" />)
    const frame = frameOf('Bowl')
    expect(frame).toHaveAttribute('data-status', 'loaded')
    expect(frame.querySelector('[aria-hidden="true"]')).toBeNull()
  })

  it('keeps the alt text available when the image fails', () => {
    render(<CutoutImage src="/missing.png" alt="Vase" />)
    fireEvent.error(screen.getByAltText('Vase'))
    expect(frameOf('Vase')).toHaveAttribute('data-status', 'error')
    expect(screen.getByAltText('Vase')).toBeInTheDocument()
  })
})
