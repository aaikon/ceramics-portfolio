import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { InfiniteCanvas } from './InfiniteCanvas'

function renderCanvas(onClick = vi.fn(), rippleIn = false) {
  render(
    <InfiniteCanvas
      cellWidth={100}
      cellHeight={100}
      rippleIn={rippleIn}
      label="Test canvas"
      renderCell={(col, row) => (
        <button type="button" onClick={onClick}>
          {col},{row}
        </button>
      )}
    />,
  )
  return { canvas: screen.getByRole('region', { name: 'Test canvas' }), onClick }
}

describe('InfiniteCanvas', () => {
  it('renders the cells around the origin, including negative ones', () => {
    renderCanvas()
    expect(screen.getByRole('button', { name: '0,0' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '-1,-1' })).toBeInTheDocument()
  })

  it('is focusable so it can be panned with the keyboard', () => {
    const { canvas } = renderCanvas()
    expect(canvas).toHaveAttribute('tabindex', '0')
  })

  it('pans when an arrow key is pressed', async () => {
    const { canvas } = renderCanvas()
    const world = screen.getByTestId('canvas-world')
    const before = world.style.transform
    fireEvent.keyDown(canvas, { key: 'ArrowRight' })
    await waitFor(() => expect(world.style.transform).not.toBe(before))
  })

  it('pans with the mouse wheel', async () => {
    const { canvas } = renderCanvas()
    const world = screen.getByTestId('canvas-world')
    fireEvent.wheel(canvas, { deltaX: 30, deltaY: 40 })
    // Centred on cell (0, 0) in a 0×0 jsdom viewport, so the offset starts at (50, 50).
    await waitFor(() => expect(world.style.transform).toBe('translate3d(-80px, -90px, 0px)'))
  })

  it('does not treat a drag as a click', () => {
    const { canvas, onClick } = renderCanvas()
    const cell = screen.getByRole('button', { name: '0,0' })
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 0, clientY: 0, button: 0 })
    fireEvent.pointerMove(canvas, { pointerId: 1, clientX: 40, clientY: 0 })
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 40, clientY: 0 })
    fireEvent.click(cell)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('still lets a plain click through', () => {
    const { canvas, onClick } = renderCanvas()
    fireEvent.pointerDown(canvas, { pointerId: 1, clientX: 0, clientY: 0, button: 0 })
    fireEvent.pointerUp(canvas, { pointerId: 1, clientX: 0, clientY: 0 })
    fireEvent.click(screen.getByRole('button', { name: '0,0' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  describe('ripple intro', () => {
    const delayOf = (name: string) =>
      screen.getByRole('button', { name }).parentElement!.style.getPropertyValue('--ripple-delay')

    it('does nothing unless enabled', () => {
      renderCanvas()
      expect(delayOf('0,0')).toBe('')
    })

    it('delays each cell by its distance from the centre', () => {
      renderCanvas(vi.fn(), true)
      expect(delayOf('0,0')).toBe('0ms')
      expect(parseInt(delayOf('1,1'))).toBeGreaterThan(parseInt(delayOf('1,0')))
      expect(delayOf('-1,0')).toBe(delayOf('1,0'))
    })

    it('does not animate cells that only appear after panning', async () => {
      const { canvas } = renderCanvas(vi.fn(), true)
      fireEvent.wheel(canvas, { deltaX: 1000, deltaY: 0 })
      const later = await screen.findByRole('button', { name: '10,0' })
      expect(later.parentElement!.style.getPropertyValue('--ripple-delay')).toBe('')
    })
  })
})
