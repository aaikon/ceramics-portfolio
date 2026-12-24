import { describe, expect, it } from 'vitest'
import {
  cellCentre,
  itemIndexForCell,
  mod,
  rippleDelays,
  sameRange,
  visibleCellRange,
} from './grid'

describe('mod', () => {
  it('wraps negative numbers into range', () => {
    expect(mod(-1, 8)).toBe(7)
    expect(mod(-9, 8)).toBe(7)
    expect(mod(9, 8)).toBe(1)
  })
})

describe('visibleCellRange', () => {
  const cell = { width: 100, height: 50 }

  it('covers the viewport plus overscan', () => {
    expect(visibleCellRange({ x: 0, y: 0 }, { width: 250, height: 100 }, cell, 1)).toEqual({
      colStart: -1,
      colEnd: 3,
      rowStart: -1,
      rowEnd: 3,
    })
  })

  it('handles negative offsets', () => {
    expect(visibleCellRange({ x: -150, y: -25 }, { width: 100, height: 50 }, cell, 0)).toEqual({
      colStart: -2,
      colEnd: -1,
      rowStart: -1,
      rowEnd: 0,
    })
  })
})

describe('sameRange', () => {
  it('compares all bounds', () => {
    const a = { colStart: 0, colEnd: 1, rowStart: 0, rowEnd: 1 }
    expect(sameRange(a, { ...a })).toBe(true)
    expect(sameRange(a, { ...a, rowEnd: 2 })).toBe(false)
  })
})

describe('itemIndexForCell', () => {
  it('returns -1 for an empty collection', () => {
    expect(itemIndexForCell(0, 0, 0)).toBe(-1)
  })

  it('always returns a valid index, including for negative cells', () => {
    for (let col = -20; col <= 20; col++) {
      for (let row = -20; row <= 20; row++) {
        const i = itemIndexForCell(col, row, 7)
        expect(i).toBeGreaterThanOrEqual(0)
        expect(i).toBeLessThan(7)
      }
    }
  })

  it('never repeats an item in horizontally or vertically adjacent cells', () => {
    for (const count of [2, 3, 5, 8, 13]) {
      for (let col = -5; col <= 5; col++) {
        for (let row = -5; row <= 5; row++) {
          const here = itemIndexForCell(col, row, count)
          expect(itemIndexForCell(col + 1, row, count)).not.toBe(here)
          expect(itemIndexForCell(col, row + 1, count)).not.toBe(here)
        }
      }
    }
  })
})

describe('rippleDelays', () => {
  const cell = { width: 100, height: 100 }
  const range = { colStart: -2, colEnd: 2, rowStart: -2, rowEnd: 2 }

  it('starts at the centre and grows with distance', () => {
    const delays = rippleDelays(range, cell, 0, { x: 50, y: 50 }, 1)
    expect(delays.get('0:0')).toBe(0)
    expect(delays.get('1:0')).toBe(100)
    expect(delays.get('2:0')).toBe(200)
    expect(delays.get('1:1')).toBe(141)
  })

  it('is symmetric, like rings on water', () => {
    const delays = rippleDelays(range, cell, 0, { x: 50, y: 50 }, 1)
    expect(delays.get('-1:0')).toBe(delays.get('1:0'))
    expect(delays.get('0:-2')).toBe(delays.get('0:2'))
  })

  it('accounts for staggered columns and speed', () => {
    const delays = rippleDelays(range, cell, 0.5, { x: 50, y: 50 }, 2)
    // Column 1 is shifted down half a cell: centre at (150, 100), distance ≈ 111.8.
    expect(delays.get('1:0')).toBe(56)
  })
})

describe('cellCentre', () => {
  const cell = { width: 100, height: 200 }

  it('returns the middle of the cell', () => {
    expect(cellCentre(0, 0, cell, 0)).toEqual({ x: 50, y: 100 })
    expect(cellCentre(-1, 2, cell, 0)).toEqual({ x: -50, y: 500 })
  })

  it('shifts odd columns by the stagger', () => {
    expect(cellCentre(1, 0, cell, 0.5)).toEqual({ x: 150, y: 200 })
    expect(cellCentre(-1, 0, cell, 0.5)).toEqual({ x: -50, y: 200 })
  })
})
